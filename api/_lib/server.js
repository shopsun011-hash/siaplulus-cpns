const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const zlib = require('node:zlib');
const {
  DB_DRIVER,
  IS_VERCEL,
  initDatabase,
  queryAll,
  queryOne,
  execute,
  hashPassword,
  verifyPassword,
  sanitizeUser
} = require('./db');

const PORT = parseInt(process.env.PORT || '3000', 10);
const ROOT_DIR = path.resolve(__dirname, '..', '..');

// JWT secret (consistent across serverless instances on Vercel)
let JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  if (IS_VERCEL) {
    JWT_SECRET = crypto.createHash('sha256')
      .update(`siaplulus:${process.env.VERCEL_PROJECT_ID || process.env.VERCEL_URL || 'default-key-2026'}`)
      .digest('hex');
  } else {
    const dataDir = path.join(ROOT_DIR, 'server', 'data');
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    const secretFile = path.join(dataDir, '.jwt_secret');
    if (fs.existsSync(secretFile)) {
      JWT_SECRET = fs.readFileSync(secretFile, 'utf8').trim();
    } else {
      JWT_SECRET = crypto.randomBytes(32).toString('hex');
      fs.writeFileSync(secretFile, JWT_SECRET, 'utf8');
    }
  }
}

// ===== JWT HELPERS (HMAC-SHA256) =====
function signToken(payload, expiresInSec = 60 * 60 * 24 * 7) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify({
    ...payload,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + expiresInSec
  })).toString('base64url');
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${sig}`;
}

function verifyToken(token) {
  try {
    const parts = String(token || '').split('.');
    if (parts.length !== 3) return null;
    const [header, body, sig] = parts;
    const expected = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    const data = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (data.exp && data.exp < Math.floor(Date.now() / 1000)) return null;
    return data;
  } catch {
    return null;
  }
}

// ===== IN-MEMORY CACHE =====
const cache = {
  questions: null,
  ebooks: null
};

async function getCachedQuestions() {
  if (!cache.questions) {
    const rows = await queryAll(`SELECT * FROM questions ORDER BY id ASC`);
    cache.questions = rows.map(r => ({
      id: r.external_id || `db-${r.id}`,
      dbId: Number(r.id),
      category: r.category,
      subCategory: r.sub_category,
      subCategoryLabel: r.sub_category_label,
      difficulty: r.difficulty,
      text: r.text,
      options: JSON.parse(r.options_json || '[]'),
      correct: Number(r.correct),
      scores: r.scores_json ? JSON.parse(r.scores_json) : null,
      points: Number(r.points || 5),
      explanation: r.explanation || '',
      steps: JSON.parse(r.steps_json || '[]')
    }));
  }
  return cache.questions;
}

async function getCachedEbooks() {
  if (!cache.ebooks) {
    const rows = await queryAll(`SELECT * FROM ebooks ORDER BY id ASC`);
    cache.ebooks = rows.map(e => ({
      id: Number(e.id),
      title: e.title,
      category: e.category,
      pages: Number(e.pages),
      size: e.size,
      description: e.description,
      fileUrl: e.file_url || '',
      isPremium: !!e.is_premium,
      downloads: Number(e.downloads || 0)
    }));
  }
  return cache.ebooks;
}

// ===== RATE LIMITER =====
const rateBuckets = new Map();
function checkRateLimit(ip, key, maxPerMin) {
  const bucketKey = `${ip}:${key}`;
  const now = Date.now();
  const cutoff = now - 60000;
  const arr = (rateBuckets.get(bucketKey) || []).filter(t => t > cutoff);
  if (arr.length >= maxPerMin) return false;
  arr.push(now);
  rateBuckets.set(bucketKey, arr);
  if (rateBuckets.size > 5000) rateBuckets.clear();
  return true;
}

// ===== HTTP HELPERS =====
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp'
};

function sendJson(req, res, status, data, cacheSeconds = 0) {
  const json = JSON.stringify(data);
  const acceptEnc = (req.headers && req.headers['accept-encoding']) || '';
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': cacheSeconds > 0 ? `public, max-age=${cacheSeconds}` : 'no-store'
  };
  if (!IS_VERCEL && json.length > 1024 && acceptEnc.includes('gzip')) {
    headers['Content-Encoding'] = 'gzip';
    res.writeHead(status, headers);
    zlib.gzip(json, (err, buf) => res.end(err ? json : buf));
  } else {
    res.writeHead(status, headers);
    res.end(json);
  }
}

function readBody(req, maxBytes = 1024 * 1024) {
  if (req.body && typeof req.body === 'object') {
    return Promise.resolve(req.body);
  }
  if (typeof req.body === 'string') {
    try { return Promise.resolve(JSON.parse(req.body || '{}')); }
    catch { return Promise.reject(new Error('Invalid JSON')); }
  }
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', chunk => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); }
      catch { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

const USER_PUBLIC_COLS = 'id, name, email, phone, role, plan, target, origin, active, expiry, join_date';

async function getAuthUser(req) {
  const authHeader = (req.headers && req.headers['authorization']) || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  if (!token) return null;
  const decoded = verifyToken(token);
  if (!decoded || !decoded.id) return null;
  const row = await queryOne(`SELECT ${USER_PUBLIC_COLS} FROM users WHERE id = ?`, [decoded.id]);
  if (!row || !row.active) return null;
  return row;
}

// ===== API ROUTER =====
async function handleApi(req, res, urlObj) {
  await initDatabase();

  const pathname = urlObj.pathname;
  const method = req.method;
  const fwd = req.headers && req.headers['x-forwarded-for'];
  const ip = (fwd || (req.socket && req.socket.remoteAddress) || 'unknown').split(',')[0].trim();

  if (!checkRateLimit(ip, 'api', 180)) {
    return sendJson(req, res, 429, { error: 'Terlalu banyak permintaan. Coba lagi sebentar.' });
  }

  // Healthcheck
  if (pathname === '/api/health' && method === 'GET') {
    const row = await queryOne(`SELECT COUNT(*) AS cnt FROM users`);
    return sendJson(req, res, 200, {
      ok: true,
      users: Number(row?.cnt || 0),
      db: DB_DRIVER
    });
  }

  // ---- AUTH ----
  if (pathname === '/api/auth/register' && method === 'POST') {
    if (!checkRateLimit(ip, 'auth', 20)) return sendJson(req, res, 429, { error: 'Terlalu banyak percobaan. Tunggu 1 menit.' });
    const body = await readBody(req);
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const phone = String(body.phone || '').trim();
    const target = String(body.target || 'CPNS').trim();

    if (!name || !email || password.length < 6) {
      return sendJson(req, res, 400, { error: 'Nama, email valid, dan password minimal 6 karakter wajib diisi.' });
    }
    const exists = await queryOne(`SELECT id FROM users WHERE lower(email) = ?`, [email]);
    if (exists) return sendJson(req, res, 409, { error: 'Email sudah terdaftar. Silakan masuk.' });

    const joinDate = new Date().toISOString().split('T')[0];
    const info = await execute(
      `INSERT INTO users (name, email, phone, password_hash, role, plan, target, active, join_date)
       VALUES (?, ?, ?, ?, 'user', 'free', ?, 1, ?)`,
      [name, email, phone, hashPassword(password), target, joinDate]
    );

    const userRow = await queryOne(`SELECT * FROM users WHERE id = ?`, [info.lastInsertRowid]);
    const user = sanitizeUser(userRow);
    const token = signToken({ id: user.id, role: user.role });
    return sendJson(req, res, 201, { user, token });
  }

  if (pathname === '/api/auth/login' && method === 'POST') {
    if (!checkRateLimit(ip, 'auth', 25)) return sendJson(req, res, 429, { error: 'Terlalu banyak percobaan login. Tunggu 1 menit.' });
    const body = await readBody(req);
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    const row = await queryOne(`SELECT * FROM users WHERE lower(email) = ?`, [email]);
    if (!row || !verifyPassword(password, row.password_hash)) {
      return sendJson(req, res, 401, { error: 'Email atau password salah.' });
    }
    if (!row.active) {
      return sendJson(req, res, 403, { error: 'Akun kamu tidak aktif. Hubungi admin.' });
    }
    const user = sanitizeUser(row);
    const token = signToken({ id: user.id, role: user.role });
    return sendJson(req, res, 200, { user, token });
  }

  if (pathname === '/api/auth/me' && method === 'GET') {
    const row = await getAuthUser(req);
    if (!row) return sendJson(req, res, 401, { error: 'Sesi berakhir. Silakan masuk kembali.' });
    return sendJson(req, res, 200, { user: sanitizeUser(row) });
  }

  if (pathname === '/api/auth/profile' && method === 'PUT') {
    const row = await getAuthUser(req);
    if (!row) return sendJson(req, res, 401, { error: 'Unauthorized' });
    const body = await readBody(req);
    const name = String(body.name || row.name).trim();
    const phone = String(body.phone ?? row.phone).trim();
    const target = String(body.target || row.target).trim();
    const origin = String(body.origin ?? row.origin).trim();

    if (body.newPassword) {
      if (String(body.newPassword).length < 6) return sendJson(req, res, 400, { error: 'Password baru minimal 6 karakter.' });
      await execute(
        `UPDATE users SET name = ?, phone = ?, target = ?, origin = ?, password_hash = ? WHERE id = ?`,
        [name, phone, target, origin, hashPassword(body.newPassword), row.id]
      );
    } else {
      await execute(
        `UPDATE users SET name = ?, phone = ?, target = ?, origin = ? WHERE id = ?`,
        [name, phone, target, origin, row.id]
      );
    }
    const updated = await queryOne(`SELECT * FROM users WHERE id = ?`, [row.id]);
    return sendJson(req, res, 200, { user: sanitizeUser(updated) });
  }

  // ---- QUESTIONS ----
  if (pathname === '/api/questions' && method === 'GET') {
    const all = await getCachedQuestions();
    const cat = urlObj.searchParams.get('category');
    const sub = urlObj.searchParams.get('subCategory');
    let list = all;
    if (cat) list = list.filter(q => q.category === cat.toLowerCase());
    if (sub) list = list.filter(q => sub.includes(q.subCategory) || (q.subCategory && sub.includes(q.subCategory.replace('-', '_'))));
    return sendJson(req, res, 200, { questions: list, total: list.length }, 30);
  }

  // ---- EBOOKS ----
  if (pathname === '/api/ebooks' && method === 'GET') {
    return sendJson(req, res, 200, { ebooks: await getCachedEbooks() }, 30);
  }

  if (pathname.match(/^\/api\/ebooks\/\d+\/download$/) && method === 'POST') {
    const row = await getAuthUser(req);
    if (!row) return sendJson(req, res, 401, { error: 'Unauthorized' });
    if (row.plan === 'free' && row.role !== 'admin') {
      return sendJson(req, res, 403, { error: 'E-Book hanya untuk member Pro/VIP.' });
    }
    const ebookId = parseInt(pathname.split('/')[3], 10);
    await execute(`UPDATE ebooks SET downloads = downloads + 1 WHERE id = ?`, [ebookId]);
    cache.ebooks = null;

    const prog = await queryOne(`SELECT * FROM user_progress WHERE user_id = ?`, [row.id]);
    const dls = prog ? JSON.parse(prog.ebooks_downloaded_json || '[]') : [];
    if (!dls.includes(ebookId)) dls.push(ebookId);
    await execute(
      `INSERT INTO user_progress (user_id, ebooks_downloaded_json, updated_at)
       VALUES (?, ?, CURRENT_TIMESTAMP)
       ON CONFLICT(user_id) DO UPDATE SET ebooks_downloaded_json = excluded.ebooks_downloaded_json, updated_at = CURRENT_TIMESTAMP`,
      [row.id, JSON.stringify(dls)]
    );

    return sendJson(req, res, 200, { ok: true, downloaded: dls });
  }

  // ---- HISTORY ----
  if (pathname === '/api/history' && method === 'GET') {
    const row = await getAuthUser(req);
    if (!row) return sendJson(req, res, 401, { error: 'Unauthorized' });
    const limit = Math.min(parseInt(urlObj.searchParams.get('limit') || '50', 10), 100);
    const items = await queryAll(`SELECT * FROM tryout_history WHERE user_id = ? ORDER BY id DESC LIMIT ?`, [row.id, limit]);
    const mapped = items.map(h => ({
      id: Number(h.id),
      label: h.label,
      category: h.category,
      score: Number(h.score),
      tiuScore: Number(h.tiu_score || 0),
      twkScore: Number(h.twk_score || 0),
      tkpScore: Number(h.tkp_score || 0),
      passed: !!h.passed,
      correct: Number(h.correct),
      total: Number(h.total),
      timeUsed: Number(h.time_used),
      date: h.date_str
    }));
    return sendJson(req, res, 200, { history: mapped });
  }

  if (pathname === '/api/history' && method === 'POST') {
    const row = await getAuthUser(req);
    if (!row) return sendJson(req, res, 401, { error: 'Unauthorized' });
    const b = await readBody(req);
    const dateStr = b.date || new Date().toLocaleDateString('id-ID');
    const info = await execute(
      `INSERT INTO tryout_history (user_id, label, category, score, tiu_score, twk_score, tkp_score, passed, correct, total, time_used, date_str)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        row.id,
        String(b.label || 'Try Out'),
        String(b.category || 'SKD'),
        Number(b.score) || 0,
        Number(b.tiuScore) || 0,
        Number(b.twkScore) || 0,
        Number(b.tkpScore) || 0,
        b.passed ? 1 : 0,
        Number(b.correct) || 0,
        Number(b.total) || 0,
        Number(b.timeUsed) || 0,
        dateStr
      ]
    );
    return sendJson(req, res, 201, { id: info.lastInsertRowid });
  }

  // ---- PROGRESS ----
  if (pathname === '/api/progress' && method === 'GET') {
    const row = await getAuthUser(req);
    if (!row) return sendJson(req, res, 401, { error: 'Unauthorized' });
    const prog = await queryOne(`SELECT * FROM user_progress WHERE user_id = ?`, [row.id]);
    return sendJson(req, res, 200, {
      program30Done: prog ? JSON.parse(prog.program30_done_json || '[]') : [],
      ebooksDownloaded: prog ? JSON.parse(prog.ebooks_downloaded_json || '[]') : []
    });
  }

  if (pathname === '/api/progress/program30' && method === 'PUT') {
    const row = await getAuthUser(req);
    if (!row) return sendJson(req, res, 401, { error: 'Unauthorized' });
    const b = await readBody(req);
    const done = Array.isArray(b.done) ? b.done : [];
    await execute(
      `INSERT INTO user_progress (user_id, program30_done_json, updated_at)
       VALUES (?, ?, CURRENT_TIMESTAMP)
       ON CONFLICT(user_id) DO UPDATE SET program30_done_json = excluded.program30_done_json, updated_at = CURRENT_TIMESTAMP`,
      [row.id, JSON.stringify(done)]
    );
    return sendJson(req, res, 200, { ok: true, done });
  }

  // ---- PAYMENT REQUESTS ----
  if (pathname === '/api/payments' && method === 'POST') {
    const row = await getAuthUser(req);
    if (!row) return sendJson(req, res, 401, { error: 'Unauthorized' });
    const b = await readBody(req);
    const info = await execute(
      `INSERT INTO payment_requests (user_id, plan, amount, method, status) VALUES (?, ?, ?, ?, 'pending')`,
      [row.id, String(b.plan || 'pro'), Number(b.amount) || 99000, String(b.method || 'qris')]
    );
    return sendJson(req, res, 201, { id: info.lastInsertRowid, status: 'pending' });
  }

  // ---- ADMIN ENDPOINTS ----
  if (pathname.startsWith('/api/admin/')) {
    const admin = await getAuthUser(req);
    if (!admin || admin.role !== 'admin') {
      return sendJson(req, res, 403, { error: 'Akses khusus Administrator.' });
    }

    if (pathname === '/api/admin/stats' && method === 'GET') {
      const [userAgg, qRow, ebRow, toRow, payRow, recentRows] = await Promise.all([
        queryOne(`
          SELECT
            COUNT(*) AS total_users,
            COALESCE(SUM(CASE WHEN plan IN ('pro','premium') THEN 1 ELSE 0 END), 0) AS pro_users,
            COALESCE(SUM(CASE WHEN plan = 'free' THEN 1 ELSE 0 END), 0) AS free_users
          FROM users
        `),
        queryOne(`SELECT COUNT(*) AS c FROM questions`),
        queryOne(`SELECT COUNT(*) AS c FROM ebooks`),
        queryOne(`SELECT COUNT(*) AS c FROM tryout_history`),
        queryOne(`SELECT COUNT(*) AS c FROM payment_requests WHERE status = 'pending'`),
        queryAll(`SELECT ${USER_PUBLIC_COLS} FROM users ORDER BY id DESC LIMIT 5`)
      ]);
      return sendJson(req, res, 200, {
        totalUsers: Number(userAgg?.total_users || 0),
        proUsers: Number(userAgg?.pro_users || 0),
        freeUsers: Number(userAgg?.free_users || 0),
        totalQuestions: Number(qRow?.c || 0),
        totalEbooks: Number(ebRow?.c || 0),
        totalTryouts: Number(toRow?.c || 0),
        pendingPayments: Number(payRow?.c || 0),
        recentUsers: recentRows.map(sanitizeUser)
      });
    }

    if (pathname === '/api/admin/users' && method === 'GET') {
      const page = Math.max(1, parseInt(urlObj.searchParams.get('page') || '1', 10));
      const limit = Math.min(100, Math.max(1, parseInt(urlObj.searchParams.get('limit') || '25', 10)));
      const cursor = parseInt(urlObj.searchParams.get('cursor') || '0', 10);
      const q = (urlObj.searchParams.get('q') || '').trim().toLowerCase();
      const plan = (urlObj.searchParams.get('plan') || '').trim();
      const status = urlObj.searchParams.get('status');

      const where = [];
      const params = [];
      if (q) {
        where.push(`(lower(name) LIKE ? OR lower(email) LIKE ? OR phone LIKE ?)`);
        params.push(`%${q}%`, `%${q}%`, `%${q}%`);
      }
      if (plan) {
        where.push(`plan = ?`);
        params.push(plan);
      }
      if (status === '1' || status === '0') {
        where.push(`active = ?`);
        params.push(parseInt(status, 10));
      }
      const countWhereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
      const rowWhere = [...where];
      const rowParams = [...params];

      let sqlTail = '';
      if (cursor > 0) {
        rowWhere.push(`id < ?`);
        rowParams.push(cursor);
        sqlTail = `ORDER BY id DESC LIMIT ?`;
        rowParams.push(limit);
      } else {
        const offset = (page - 1) * limit;
        sqlTail = `ORDER BY id DESC LIMIT ? OFFSET ?`;
        rowParams.push(limit, offset);
      }
      const rowWhereSql = rowWhere.length ? `WHERE ${rowWhere.join(' AND ')}` : '';

      const [totalRow, rows] = await Promise.all([
        queryOne(`SELECT COUNT(*) AS c FROM users ${countWhereSql}`, params),
        queryAll(`SELECT ${USER_PUBLIC_COLS} FROM users ${rowWhereSql} ${sqlTail}`, rowParams)
      ]);
      const total = Number(totalRow?.c || 0);
      const users = rows.map(sanitizeUser);
      const nextCursor = users.length === limit ? users[users.length - 1].id : null;
      return sendJson(req, res, 200, {
        users,
        total,
        page,
        nextCursor,
        totalPages: Math.max(1, Math.ceil(total / limit))
      });
    }

    if (pathname === '/api/admin/users' && method === 'POST') {
      const b = await readBody(req);
      const email = String(b.email || '').trim().toLowerCase();
      if (!b.name || !email || !b.password || String(b.password).length < 6) {
        return sendJson(req, res, 400, { error: 'Nama, email, dan password min. 6 karakter wajib diisi.' });
      }
      if (await queryOne(`SELECT id FROM users WHERE lower(email) = ?`, [email])) {
        return sendJson(req, res, 409, { error: 'Email sudah terdaftar!' });
      }
      const joinDate = new Date().toISOString().split('T')[0];
      const info = await execute(
        `INSERT INTO users (name, email, phone, password_hash, role, plan, active, expiry, join_date)
         VALUES (?, ?, ?, ?, 'user', ?, 1, ?, ?)`,
        [String(b.name).trim(), email, String(b.phone || '').trim(), hashPassword(b.password), String(b.plan || 'free'), b.expiry || null, joinDate]
      );
      const created = await queryOne(`SELECT * FROM users WHERE id = ?`, [info.lastInsertRowid]);
      return sendJson(req, res, 201, { user: sanitizeUser(created) });
    }

    if (pathname.match(/^\/api\/admin\/users\/\d+\/acc-pro$/) && method === 'POST') {
      const uid = parseInt(pathname.split('/')[4], 10);
      const u = await queryOne(`SELECT * FROM users WHERE id = ?`, [uid]);
      if (!u) return sendJson(req, res, 404, { error: 'Pengguna tidak ditemukan.' });

      const d = new Date();
      d.setFullYear(d.getFullYear() + 1);
      const expStr = d.toISOString().split('T')[0];

      await execute(`UPDATE users SET plan = 'pro', expiry = ?, active = 1 WHERE id = ?`, [expStr, uid]);
      await execute(`UPDATE payment_requests SET status = 'approved', approved_at = CURRENT_TIMESTAMP WHERE user_id = ? AND status = 'pending'`, [uid]);

      const updated = await queryOne(`SELECT * FROM users WHERE id = ?`, [uid]);
      return sendJson(req, res, 200, { user: sanitizeUser(updated) });
    }

    if (pathname.match(/^\/api\/admin\/users\/\d+$/) && method === 'PUT') {
      const uid = parseInt(pathname.split('/')[4], 10);
      const u = await queryOne(`SELECT * FROM users WHERE id = ?`, [uid]);
      if (!u) return sendJson(req, res, 404, { error: 'Pengguna tidak ditemukan.' });
      const b = await readBody(req);
      await execute(
        `UPDATE users SET name = ?, email = ?, phone = ?, plan = ?, expiry = ?, active = ? WHERE id = ?`,
        [
          String(b.name ?? u.name).trim(),
          String(b.email ?? u.email).trim().toLowerCase(),
          String(b.phone ?? u.phone).trim(),
          String(b.plan ?? u.plan),
          b.expiry !== undefined ? (b.expiry || null) : u.expiry,
          b.active !== undefined ? (b.active ? 1 : 0) : u.active,
          uid
        ]
      );
      const updated = await queryOne(`SELECT * FROM users WHERE id = ?`, [uid]);
      return sendJson(req, res, 200, { user: sanitizeUser(updated) });
    }

    if (pathname.match(/^\/api\/admin\/users\/\d+$/) && method === 'DELETE') {
      const uid = parseInt(pathname.split('/')[4], 10);
      const u = await queryOne(`SELECT * FROM users WHERE id = ?`, [uid]);
      if (!u) return sendJson(req, res, 404, { error: 'Pengguna tidak ditemukan.' });
      if (u.role === 'admin') return sendJson(req, res, 400, { error: 'Akun admin tidak dapat dihapus.' });
      await execute(`DELETE FROM users WHERE id = ?`, [uid]);
      return sendJson(req, res, 200, { ok: true });
    }

    if (pathname === '/api/admin/soal' && method === 'POST') {
      const b = await readBody(req);
      if (!b.text || !Array.isArray(b.options) || b.options.length < 2) {
        return sendJson(req, res, 400, { error: 'Teks soal dan minimal 2 pilihan jawaban wajib diisi.' });
      }
      const info = await execute(
        `INSERT INTO questions (external_id, category, sub_category, difficulty, text, options_json, correct, points, steps_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          `custom-${Date.now()}`,
          String(b.cat || 'tiu').toLowerCase(),
          String(b.subtype || 'tiu_deret'),
          String(b.level || 'Sedang'),
          String(b.text),
          JSON.stringify(b.options),
          parseInt(b.correct || 0, 10),
          parseInt(b.points || 5, 10),
          JSON.stringify(Array.isArray(b.steps) ? b.steps : [])
        ]
      );
      cache.questions = null;
      return sendJson(req, res, 201, { id: info.lastInsertRowid });
    }

    if (pathname.match(/^\/api\/admin\/soal\/\d+$/) && method === 'DELETE') {
      const qid = parseInt(pathname.split('/')[4], 10);
      await execute(`DELETE FROM questions WHERE id = ?`, [qid]);
      cache.questions = null;
      return sendJson(req, res, 200, { ok: true });
    }

    if (pathname === '/api/admin/ebooks' && method === 'POST') {
      const b = await readBody(req);
      if (!b.title) return sendJson(req, res, 400, { error: 'Judul e-book wajib diisi.' });
      const info = await execute(
        `INSERT INTO ebooks (title, category, pages, size, description, file_url, is_premium)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [b.title, b.category || 'TIU', Number(b.pages) || 30, b.size || '2 MB', b.description || '', b.fileUrl || '', b.isPremium === false ? 0 : 1]
      );
      cache.ebooks = null;
      return sendJson(req, res, 201, { id: info.lastInsertRowid });
    }

    if (pathname.match(/^\/api\/admin\/ebooks\/\d+$/) && method === 'DELETE') {
      const eid = parseInt(pathname.split('/')[4], 10);
      await execute(`DELETE FROM ebooks WHERE id = ?`, [eid]);
      cache.ebooks = null;
      return sendJson(req, res, 200, { ok: true });
    }

    if (pathname === '/api/admin/laporan' && method === 'GET') {
      const [agg, topUsersRaw] = await Promise.all([
        queryOne(`
          SELECT
            COUNT(*) AS total_to,
            COALESCE(AVG(score), 0) AS avg_score,
            COALESCE(SUM(CASE WHEN passed = 1 THEN 1 ELSE 0 END), 0) AS passed_count
          FROM tryout_history
        `),
        queryAll(`
          SELECT u.id, u.name, u.email, u.plan, COUNT(h.id) AS total_to, COALESCE(ROUND(AVG(h.score)), 0) AS avg_score
          FROM users u
          LEFT JOIN tryout_history h ON h.user_id = u.id
          WHERE u.role != 'admin'
          GROUP BY u.id, u.name, u.email, u.plan
          ORDER BY total_to DESC, avg_score DESC
          LIMIT 20
        `)
      ]);
      const totalTO = Number(agg?.total_to || 0);
      const avgScore = Math.round(Number(agg?.avg_score || 0));
      const passedCount = Number(agg?.passed_count || 0);
      const passRate = totalTO > 0 ? Math.round((passedCount / totalTO) * 100) : 0;
      const topUsers = topUsersRaw.map(u => ({
        id: Number(u.id),
        name: u.name,
        email: u.email,
        plan: u.plan,
        total_to: Number(u.total_to || 0),
        avg_score: Number(u.avg_score || 0)
      }));
      return sendJson(req, res, 200, { totalTO, avgScore, passRate, topUsers });
    }
  }

  return sendJson(req, res, 404, { error: 'Endpoint API tidak ditemukan.' });
}

// ===== STATIC FILE SERVER (FOR LOCAL NODE RUN) =====
function serveStatic(req, res, urlObj) {
  let reqPath = decodeURIComponent(urlObj.pathname);
  if (reqPath === '/') reqPath = '/index.html';

  const safePath = path.normalize(reqPath).replace(/^(\.\.[\/\\])+/, '');
  const filePath = path.join(ROOT_DIR, safePath);

  if (!filePath.startsWith(ROOT_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  if (/^[\/\\]?(server|api)[\/\\]?/i.test(safePath)) {
    res.writeHead(404);
    return res.end('Not Found');
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('404 Not Found');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const etag = `"${stat.size}-${Math.floor(stat.mtimeMs)}"`;

    if (req.headers['if-none-match'] === etag) {
      res.writeHead(304);
      return res.end();
    }

    const cacheControl = (ext === '.css' || ext === '.js' || ext === '.svg' || ext === '.png')
      ? 'public, max-age=3600'
      : 'no-cache';

    const headers = {
      'Content-Type': contentType,
      'ETag': etag,
      'Cache-Control': cacheControl,
      'X-Content-Type-Options': 'nosniff'
    };

    const acceptEnc = req.headers['accept-encoding'] || '';
    const compressible = ['.html', '.css', '.js', '.svg', '.json'].includes(ext);

    fs.readFile(filePath, (readErr, data) => {
      if (readErr) {
        res.writeHead(500);
        return res.end('Internal Error');
      }
      if (compressible && data.length > 1024 && acceptEnc.includes('gzip')) {
        headers['Content-Encoding'] = 'gzip';
        res.writeHead(200, headers);
        zlib.gzip(data, (zErr, zBuf) => res.end(zErr ? data : zBuf));
      } else {
        res.writeHead(200, headers);
        res.end(data);
      }
    });
  });
}

async function handleRequest(req, res) {
  try {
    const urlObj = new URL(req.url, `http://${(req.headers && req.headers.host) || 'localhost'}`);
    if (urlObj.pathname.startsWith('/api/')) {
      await handleApi(req, res, urlObj);
    } else if (!IS_VERCEL) {
      serveStatic(req, res, urlObj);
    } else {
      sendJson(req, res, 404, { error: 'Not Found' });
    }
  } catch (err) {
    console.error('Server error:', err);
    if (!res.headersSent) {
      sendJson(req, res, 500, { error: 'Terjadi kesalahan pada server.' });
    }
  }
}

if (require.main === module) {
  initDatabase()
    .then(() => {
      const server = http.createServer(handleRequest);
      server.listen(PORT, () => {
        console.log(`SiapLulus server running on http://localhost:${PORT}`);
      });
    })
    .catch(err => {
      console.error('Failed to start server:', err);
      process.exit(1);
    });
}

module.exports = { handleRequest, handleApi, PORT };
