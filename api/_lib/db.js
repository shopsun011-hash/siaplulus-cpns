const { DatabaseSync } = require('node:sqlite');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const IS_VERCEL = !!process.env.VERCEL;

// 1. Supabase / PostgreSQL detection (supports Vercel Supabase integration + custom env)
const POSTGRES_URL = (
  process.env.SUPABASE_DB_URL ||
  process.env.POSTGRES_URL ||
  process.env.DATABASE_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL_NON_POOLING ||
  ''
).trim();
const USE_POSTGRES = Boolean(POSTGRES_URL && /^postgres(ql)?:\/\//i.test(POSTGRES_URL));

// 2. Turso libSQL detection (optional alternative)
const TURSO_URL = process.env.TURSO_DATABASE_URL
  ? process.env.TURSO_DATABASE_URL.replace(/^libsql:\/\//i, 'https://').replace(/\/$/, '')
  : '';
const TURSO_TOKEN = process.env.TURSO_AUTH_TOKEN || '';
const USE_TURSO = !USE_POSTGRES && Boolean(TURSO_URL && TURSO_TOKEN);

const DB_DRIVER = USE_POSTGRES
  ? 'supabase-postgres'
  : (USE_TURSO ? 'turso-libsql' : (IS_VERCEL ? 'sqlite-tmp-ephemeral' : 'sqlite-wal'));

// ===== PASSWORD HASHING (SCRYPT) =====
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(String(password), salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

// ===== POSTGRESQL / SUPABASE DRIVER =====
let pgPool = null;

function sanitizePgUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    u.searchParams.delete('sslmode');
    u.searchParams.delete('supa');
    return {
      connectionString: u.toString(),
      isLocal: ['localhost', '127.0.0.1', '::1'].includes(u.hostname)
    };
  } catch {
    return { connectionString: rawUrl, isLocal: false };
  }
}

function getPgPool() {
  if (pgPool) return pgPool;
  const { Pool } = require('pg');
  const { connectionString, isLocal } = sanitizePgUrl(POSTGRES_URL);
  pgPool = new Pool({
    connectionString,
    ssl: isLocal ? false : { rejectUnauthorized: false },
    max: IS_VERCEL ? 5 : 15,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 10000,
    statement_timeout: 10000,
    idle_in_transaction_session_timeout: 10000
  });
  pgPool.on('error', err => {
    console.error('Unexpected Postgres pool error:', err.message);
  });
  return pgPool;
}

// Convert ? placeholders (outside single-quoted strings) to $1, $2, ...
function toPgSql(sql, { returningId = false } = {}) {
  let out = '';
  let idx = 1;
  let inSingleQuote = false;

  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    if (ch === "'") {
      out += ch;
      if (inSingleQuote && sql[i + 1] === "'") {
        out += "'";
        i++;
      } else {
        inSingleQuote = !inSingleQuote;
      }
    } else if (ch === '?' && !inSingleQuote) {
      out += `$${idx++}`;
    } else {
      out += ch;
    }
  }

  out = out.replace(/datetime\('now'\)/gi, 'NOW()');

  if (
    returningId &&
    /^\s*INSERT\s+INTO\s+(users|questions|tryout_history|ebooks|payment_requests)\b/i.test(out) &&
    !/\bRETURNING\b/i.test(out)
  ) {
    out = out.replace(/;\s*$/, '') + ' RETURNING id';
  }

  return out;
}

// ===== LOCAL SQLITE DRIVER =====
let localDb = null;

function getLocalDb() {
  if (localDb) return localDb;
  let dbPath = process.env.DB_PATH;
  if (!dbPath) {
    if (IS_VERCEL) {
      dbPath = '/tmp/siaplulus.db';
    } else {
      const dataDir = path.join(__dirname, '..', '..', 'server', 'data');
      if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
      dbPath = path.join(dataDir, 'siaplulus.db');
    }
  }
  localDb = new DatabaseSync(dbPath);
  localDb.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = NORMAL;
    PRAGMA foreign_keys = ON;
    PRAGMA temp_store = MEMORY;
    PRAGMA cache_size = -64000;
  `);
  return localDb;
}

// ===== TURSO HTTP DRIVER =====
function encodeTursoArg(v) {
  if (v === null || v === undefined) return { type: 'null' };
  if (typeof v === 'boolean') return { type: 'integer', value: v ? '1' : '0' };
  if (typeof v === 'number') {
    return Number.isInteger(v)
      ? { type: 'integer', value: String(v) }
      : { type: 'float', value: v };
  }
  return { type: 'text', value: String(v) };
}

function decodeTursoCell(cell) {
  if (!cell || cell.type === 'null') return null;
  if (cell.type === 'integer' || cell.type === 'float') return Number(cell.value);
  return cell.value;
}

async function tursoPipeline(statements) {
  const requests = statements.map(s => ({
    type: 'execute',
    stmt: {
      sql: s.sql,
      args: (s.params || []).map(encodeTursoArg)
    }
  }));
  requests.push({ type: 'close' });

  const resp = await fetch(`${TURSO_URL}/v2/pipeline`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${TURSO_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ requests })
  });
  if (!resp.ok) {
    const txt = await resp.text().catch(() => '');
    throw new Error(`Turso HTTP ${resp.status}: ${txt}`);
  }
  const data = await resp.json();
  const out = [];
  for (let i = 0; i < statements.length; i++) {
    const res = data.results && data.results[i];
    if (!res || res.type !== 'ok') {
      const msg = res?.error?.message || 'Turso execute error';
      throw new Error(msg);
    }
    const r = res.response.result;
    const cols = (r.cols || []).map(c => c.name);
    const rows = (r.rows || []).map(rowArr => {
      const obj = {};
      cols.forEach((col, ci) => { obj[col] = decodeTursoCell(rowArr[ci]); });
      return obj;
    });
    out.push({
      rows,
      changes: r.affected_row_count || 0,
      lastInsertRowid: r.last_insert_rowid != null ? Number(r.last_insert_rowid) : null
    });
  }
  return out;
}

// ===== UNIFIED QUERY API =====
async function queryAll(sql, params = []) {
  if (USE_POSTGRES) {
    const res = await getPgPool().query(toPgSql(sql), params);
    return res.rows;
  }
  if (USE_TURSO) {
    const [res] = await tursoPipeline([{ sql, params }]);
    return res.rows;
  }
  return getLocalDb().prepare(sql).all(...params);
}

async function queryOne(sql, params = []) {
  if (USE_POSTGRES) {
    const res = await getPgPool().query(toPgSql(sql), params);
    return res.rows[0] || null;
  }
  if (USE_TURSO) {
    const [res] = await tursoPipeline([{ sql, params }]);
    return res.rows[0] || null;
  }
  return getLocalDb().prepare(sql).get(...params) || null;
}

async function execute(sql, params = []) {
  if (USE_POSTGRES) {
    const res = await getPgPool().query(toPgSql(sql, { returningId: true }), params);
    const id = res.rows && res.rows[0] && res.rows[0].id != null ? Number(res.rows[0].id) : null;
    return { changes: res.rowCount || 0, lastInsertRowid: id };
  }
  if (USE_TURSO) {
    const [res] = await tursoPipeline([{ sql, params }]);
    return { changes: res.changes, lastInsertRowid: res.lastInsertRowid };
  }
  const info = getLocalDb().prepare(sql).run(...params);
  return { changes: info.changes, lastInsertRowid: Number(info.lastInsertRowid) };
}

// ===== INITIALIZATION & SEEDING =====
let initPromise = null;

async function initDatabase() {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    if (USE_POSTGRES) {
      const pgSchema = fs.readFileSync(path.join(__dirname, 'schema-supabase.sql'), 'utf8');
      await getPgPool().query(pgSchema);
    } else {
      const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
      if (USE_TURSO) {
        const stmts = schemaSql
          .split(';')
          .map(s => s.replace(/--.*$/gm, '').trim())
          .filter(Boolean);
        await tursoPipeline(stmts.map(sql => ({ sql, params: [] })));
      } else {
        getLocalDb().exec(schemaSql);
      }
    }

    // 1. Seed / Sync Admin & Demo Users
    const adminEmail = 'awal06@gmail.com';
    const existingAdmin = await queryOne(`SELECT id, email FROM users WHERE role = 'admin' OR lower(email) = ?`, [adminEmail]);

    if (!existingAdmin) {
      await execute(
        `INSERT INTO users (name, email, phone, password_hash, role, plan, active, join_date)
         VALUES (?, ?, ?, ?, 'admin', 'premium', 1, '2024-01-01')
         ON CONFLICT (email) DO NOTHING`,
        ['Admin Awal', adminEmail, '082292958132', hashPassword('Awalweb123')]
      );
    } else if (existingAdmin.email !== adminEmail) {
      await execute(
        `UPDATE users SET email = ?, password_hash = ?, role = 'admin', active = 1 WHERE id = ?`,
        [adminEmail, hashPassword('Awalweb123'), existingAdmin.id]
      );
    }

    const userCountRow = await queryOne(`SELECT COUNT(*) AS cnt FROM users`);
    if (Number(userCountRow?.cnt || 0) <= 1) {
      await execute(
        `INSERT INTO users (name, email, phone, password_hash, role, plan, active, expiry, join_date)
         VALUES (?, ?, ?, ?, 'user', 'pro', 1, '2027-03-15', '2024-03-15')
         ON CONFLICT (email) DO NOTHING`,
        ['Budi Santoso', 'budi@email.com', '081234567890', hashPassword('user123')]
      );
      await execute(
        `INSERT INTO users (name, email, phone, password_hash, role, plan, active, expiry, join_date)
         VALUES (?, ?, ?, ?, 'user', 'free', 1, NULL, '2024-04-01')
         ON CONFLICT (email) DO NOTHING`,
        ['Siti Rahma', 'siti@email.com', '081987654321', hashPassword('user123')]
      );
    }

    // 2. Seed Questions from js/questions.js if empty
    const qCountRow = await queryOne(`SELECT COUNT(*) AS cnt FROM questions`);
    if (Number(qCountRow?.cnt || 0) === 0) {
      const qPath = path.join(__dirname, '..', '..', 'js', 'questions.js');
      if (fs.existsSync(qPath)) {
        const qCode = fs.readFileSync(qPath, 'utf8');
        const win = {};
        new Function('window', qCode)(win);
        const bank = win.QUESTION_BANK || {};
        const batch = [];
        const insertQSql = `INSERT INTO questions (
          external_id, category, sub_category, sub_category_label, difficulty,
          text, options_json, correct, scores_json, points, explanation, steps_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT (external_id) DO NOTHING`;

        ['tiu', 'twk', 'tkp'].forEach(cat => {
          (bank[cat] || []).forEach(q => {
            batch.push({
              sql: insertQSql,
              params: [
                q.id || `${cat}-${Date.now()}-${Math.random()}`,
                cat,
                q.subCategory || cat,
                q.subCategoryLabel || '',
                q.difficulty || 'Sedang',
                q.text,
                JSON.stringify(q.options || []),
                Number.isInteger(q.correct) ? q.correct : 0,
                q.scores ? JSON.stringify(q.scores) : null,
                q.points || 5,
                q.explanation || '',
                JSON.stringify(q.steps || [])
              ]
            });
          });
        });

        if (batch.length > 0) {
          if (USE_POSTGRES) {
            const client = await getPgPool().connect();
            try {
              await client.query('BEGIN');
              const chunkSize = 100;
              for (let i = 0; i < batch.length; i += chunkSize) {
                const chunk = batch.slice(i, i + chunkSize);
                const flatParams = [];
                const valueGroups = chunk.map((b, rowIdx) => {
                  const base = rowIdx * 12;
                  flatParams.push(...b.params);
                  return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6}, $${base + 7}, $${base + 8}, $${base + 9}, $${base + 10}, $${base + 11}, $${base + 12})`;
                });
                await client.query(
                  `INSERT INTO questions (
                    external_id, category, sub_category, sub_category_label, difficulty,
                    text, options_json, correct, scores_json, points, explanation, steps_json
                  ) VALUES ${valueGroups.join(', ')}
                  ON CONFLICT (external_id) DO NOTHING`,
                  flatParams
                );
              }
              await client.query('COMMIT');
            } catch (e) {
              await client.query('ROLLBACK');
              throw e;
            } finally {
              client.release();
            }
          } else if (USE_TURSO) {
            await tursoPipeline(batch);
          } else {
            const db = getLocalDb();
            db.exec('BEGIN');
            try {
              batch.forEach(b => db.prepare(b.sql).run(...b.params));
              db.exec('COMMIT');
            } catch (e) {
              db.exec('ROLLBACK');
              throw e;
            }
          }
        }
      }
    }

    // 3. Seed Default E-Books if empty
    const ebCountRow = await queryOne(`SELECT COUNT(*) AS cnt FROM ebooks`);
    if (Number(ebCountRow?.cnt || 0) === 0) {
      const defaultEbooks = [
        ['Modul Lengkap TIU HOTS (20 Bentuk Soal)', 'TIU', 120, '4.8 MB', 'Pembahasan tuntas 20 bentuk soal TIU lengkap dengan rumus cepat & trik eliminasi.', 1],
        ['Ringkasan Materi TWK: Pilar Negara & UUD 1945', 'TWK', 85, '3.2 MB', 'Rangkuman Pancasila, UUD 1945, Bhinneka Tunggal Ika, dan NKRI sesuai kisi-kisi BKN.', 1],
        ['Strategi Skor Maksimal TKP Skala 1-5', 'TKP', 64, '2.5 MB', 'Kunci pola jawaban bernilai 5 untuk Pelayanan Publik, Jejaring Kerja, dan Anti-Radikalisme.', 1],
        ['Bank Soal & Pembahasan CPNS 2026/2027', 'BUNDEL', 210, '7.4 MB', 'Paket kompilasi SKD terlengkap untuk CPNS, Sekolah Kedinasan, TNI, dan POLRI.', 1]
      ];
      for (const eb of defaultEbooks) {
        await execute(
          `INSERT INTO ebooks (title, category, pages, size, description, is_premium) VALUES (?, ?, ?, ?, ?, ?)`,
          eb
        );
      }
    }
  })().catch(err => {
    initPromise = null;
    throw err;
  });
  return initPromise;
}

function sanitizeUser(row) {
  if (!row) return null;
  return {
    id: Number(row.id),
    name: row.name,
    email: row.email,
    phone: row.phone || '',
    role: row.role,
    plan: row.plan,
    target: row.target || 'CPNS',
    origin: row.origin || '',
    active: !!row.active,
    expiry: row.expiry || null,
    joinDate: row.join_date
  };
}

module.exports = {
  USE_POSTGRES,
  USE_TURSO,
  IS_VERCEL,
  DB_DRIVER,
  toPgSql,
  initDatabase,
  queryAll,
  queryOne,
  execute,
  hashPassword,
  verifyPassword,
  sanitizeUser
};
