-- SiapLulus CPNS / Kedinasan / TNI-POLRI Database Schema
-- Optimized for tens of thousands of users (SQLite WAL & PostgreSQL compatible)

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT DEFAULT '',
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user',       -- 'user' | 'admin'
  plan TEXT NOT NULL DEFAULT 'free',       -- 'free' | 'pro' | 'premium'
  target TEXT DEFAULT 'CPNS',
  origin TEXT DEFAULT '',
  active INTEGER NOT NULL DEFAULT 1,       -- 1 = active, 0 = disabled
  expiry TEXT DEFAULT NULL,                -- YYYY-MM-DD or NULL
  join_date TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_plan ON users(plan);
CREATE INDEX IF NOT EXISTS idx_users_active ON users(active);
CREATE INDEX IF NOT EXISTS idx_users_created ON users(created_at DESC);

CREATE TABLE IF NOT EXISTS questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  external_id TEXT UNIQUE,
  category TEXT NOT NULL,                  -- 'tiu' | 'twk' | 'tkp'
  sub_category TEXT NOT NULL,
  sub_category_label TEXT DEFAULT '',
  difficulty TEXT DEFAULT 'Sedang',
  text TEXT NOT NULL,
  options_json TEXT NOT NULL,              -- JSON array of strings
  correct INTEGER NOT NULL DEFAULT 0,
  scores_json TEXT DEFAULT NULL,           -- JSON array for TKP 1-5 scale
  points INTEGER NOT NULL DEFAULT 5,
  explanation TEXT DEFAULT '',
  steps_json TEXT NOT NULL DEFAULT '[]',   -- JSON array of step strings
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_questions_cat_sub ON questions(category, sub_category);

CREATE TABLE IF NOT EXISTS tryout_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  label TEXT NOT NULL,
  category TEXT NOT NULL,
  score INTEGER NOT NULL,
  tiu_score INTEGER DEFAULT 0,
  twk_score INTEGER DEFAULT 0,
  tkp_score INTEGER DEFAULT 0,
  passed INTEGER NOT NULL DEFAULT 0,       -- 1 = pass, 0 = fail
  correct INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL DEFAULT 0,
  time_used INTEGER NOT NULL DEFAULT 0,
  date_str TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_history_user_created ON tryout_history(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS user_progress (
  user_id INTEGER PRIMARY KEY,
  program30_done_json TEXT NOT NULL DEFAULT '[]',
  ebooks_downloaded_json TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS ebooks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  category TEXT NOT NULL,                  -- 'TIU' | 'TWK' | 'TKP' | 'BUNDEL'
  pages INTEGER NOT NULL DEFAULT 30,
  size TEXT DEFAULT '2 MB',
  description TEXT DEFAULT '',
  file_url TEXT DEFAULT '',
  is_premium INTEGER NOT NULL DEFAULT 1,
  downloads INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_ebooks_cat ON ebooks(category);

CREATE TABLE IF NOT EXISTS payment_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  plan TEXT NOT NULL DEFAULT 'pro',
  amount INTEGER NOT NULL DEFAULT 99000,
  method TEXT NOT NULL DEFAULT 'qris',     -- 'qris' | 'gopay' | 'seabank'
  status TEXT NOT NULL DEFAULT 'pending',  -- 'pending' | 'approved' | 'rejected'
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  approved_at TEXT DEFAULT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_payments_status ON payment_requests(status, created_at DESC);
