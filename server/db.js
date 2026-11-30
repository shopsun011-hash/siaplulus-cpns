const { DatabaseSync } = require('node:sqlite');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const DB_PATH = process.env.DB_PATH || path.join(DATA_DIR, 'siaplulus.db');
const db = new DatabaseSync(DB_PATH);

// Performance tuning for tens of thousands of concurrent reads/writes
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA synchronous = NORMAL;
  PRAGMA foreign_keys = ON;
  PRAGMA temp_store = MEMORY;
  PRAGMA cache_size = -64000;
`);

// Initialize schema
const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
db.exec(schemaSql);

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

// ===== SEED INITIAL DATA =====
function seedDatabase() {
  // 1. Seed / Sync Admin & Demo Users
  const adminEmail = 'awal06@gmail.com';
  const adminPassHash = hashPassword('Awalweb123');
  const existingAdmin = db.prepare(`SELECT id FROM users WHERE role = 'admin' OR lower(email) = ?`).get(adminEmail);

  if (!existingAdmin) {
    db.prepare(`
      INSERT INTO users (name, email, phone, password_hash, role, plan, active, join_date)
      VALUES (?, ?, ?, ?, 'admin', 'premium', 1, '2024-01-01')
    `).run('Admin Awal', adminEmail, '082292958132', adminPassHash);
  } else {
    db.prepare(`UPDATE users SET email = ?, password_hash = ?, role = 'admin', active = 1 WHERE id = ?`)
      .run(adminEmail, adminPassHash, existingAdmin.id);
  }

  const userCount = db.prepare(`SELECT COUNT(*) AS cnt FROM users`).get().cnt;
  if (userCount <= 1) {
    const insertUser = db.prepare(`
      INSERT OR IGNORE INTO users (name, email, phone, password_hash, role, plan, active, expiry, join_date)
      VALUES (?, ?, ?, ?, 'user', ?, 1, ?, ?)
    `);
    insertUser.run('Budi Santoso', 'budi@email.com', '081234567890', hashPassword('user123'), 'pro', '2027-03-15', '2024-03-15');
    insertUser.run('Siti Rahma', 'siti@email.com', '081987654321', hashPassword('user123'), 'free', null, '2024-04-01');
  }

  // 2. Seed Questions from js/questions.js if empty
  const qCount = db.prepare(`SELECT COUNT(*) AS cnt FROM questions`).get().cnt;
  if (qCount === 0) {
    const qPath = path.join(__dirname, '..', 'js', 'questions.js');
    if (fs.existsSync(qPath)) {
      const qCode = fs.readFileSync(qPath, 'utf8');
      const win = {};
      new Function('window', qCode)(win);
      const bank = win.QUESTION_BANK || {};
      const insertQ = db.prepare(`
        INSERT OR IGNORE INTO questions (
          external_id, category, sub_category, sub_category_label, difficulty,
          text, options_json, correct, scores_json, points, explanation, steps_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      db.exec('BEGIN');
      try {
        ['tiu', 'twk', 'tkp'].forEach(cat => {
          (bank[cat] || []).forEach(q => {
            insertQ.run(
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
            );
          });
        });
        db.exec('COMMIT');
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }
    }
  }

  // 3. Seed Default E-Books if empty
  const ebCount = db.prepare(`SELECT COUNT(*) AS cnt FROM ebooks`).get().cnt;
  if (ebCount === 0) {
    const defaultEbooks = [
      ['Modul Lengkap TIU HOTS (20 Bentuk Soal)', 'TIU', 120, '4.8 MB', 'Pembahasan tuntas 20 bentuk soal TIU lengkap dengan rumus cepat & trik eliminasi.', 1],
      ['Ringkasan Materi TWK: Pilar Negara & UUD 1945', 'TWK', 85, '3.2 MB', 'Rangkuman Pancasila, UUD 1945, Bhinneka Tunggal Ika, dan NKRI sesuai kisi-kisi BKN.', 1],
      ['Strategi Skor Maksimal TKP Skala 1-5', 'TKP', 64, '2.5 MB', 'Kunci pola jawaban bernilai 5 untuk Pelayanan Publik, Jejaring Kerja, dan Anti-Radikalisme.', 1],
      ['Bank Soal & Pembahasan CPNS 2026/2027', 'BUNDEL', 210, '7.4 MB', 'Paket kompilasi SKD terlengkap untuk CPNS, Sekolah Kedinasan, TNI, dan POLRI.', 1]
    ];
    const insertEb = db.prepare(`
      INSERT INTO ebooks (title, category, pages, size, description, is_premium)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    defaultEbooks.forEach(eb => insertEb.run(...eb));
  }
}

seedDatabase();

function sanitizeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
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
  db,
  DB_PATH,
  hashPassword,
  verifyPassword,
  sanitizeUser
};
