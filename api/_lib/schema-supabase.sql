-- SiapLulus CPNS / Kedinasan / TNI-POLRI - Supabase PostgreSQL Schema
-- Optimized for tens of thousands of users on Vercel Serverless + Supabase Transaction Pooler

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT DEFAULT '',
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user',
  plan TEXT NOT NULL DEFAULT 'free',
  target TEXT DEFAULT 'CPNS',
  origin TEXT DEFAULT '',
  active INTEGER NOT NULL DEFAULT 1,
  expiry TEXT DEFAULT NULL,
  join_date TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_lower_email ON users(lower(email));
CREATE INDEX IF NOT EXISTS idx_users_plan ON users(plan);
CREATE INDEX IF NOT EXISTS idx_users_active ON users(active);
CREATE INDEX IF NOT EXISTS idx_users_created ON users(created_at DESC);

CREATE TABLE IF NOT EXISTS questions (
  id SERIAL PRIMARY KEY,
  external_id TEXT UNIQUE,
  category TEXT NOT NULL,
  sub_category TEXT NOT NULL,
  sub_category_label TEXT DEFAULT '',
  difficulty TEXT DEFAULT 'Sedang',
  text TEXT NOT NULL,
  options_json TEXT NOT NULL,
  correct INTEGER NOT NULL DEFAULT 0,
  scores_json TEXT DEFAULT NULL,
  points INTEGER NOT NULL DEFAULT 5,
  explanation TEXT DEFAULT '',
  steps_json TEXT NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_questions_cat_sub ON questions(category, sub_category);

CREATE TABLE IF NOT EXISTS tryout_history (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  category TEXT NOT NULL,
  score INTEGER NOT NULL,
  tiu_score INTEGER DEFAULT 0,
  twk_score INTEGER DEFAULT 0,
  tkp_score INTEGER DEFAULT 0,
  passed INTEGER NOT NULL DEFAULT 0,
  correct INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL DEFAULT 0,
  time_used INTEGER NOT NULL DEFAULT 0,
  date_str TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_history_user_created ON tryout_history(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS user_progress (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  program30_done_json TEXT NOT NULL DEFAULT '[]',
  ebooks_downloaded_json TEXT NOT NULL DEFAULT '[]',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ebooks (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  pages INTEGER NOT NULL DEFAULT 30,
  size TEXT DEFAULT '2 MB',
  description TEXT DEFAULT '',
  file_url TEXT DEFAULT '',
  is_premium INTEGER NOT NULL DEFAULT 1,
  downloads INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ebooks_cat ON ebooks(category);

CREATE TABLE IF NOT EXISTS payment_requests (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan TEXT NOT NULL DEFAULT 'pro',
  amount INTEGER NOT NULL DEFAULT 99000,
  method TEXT NOT NULL DEFAULT 'qris',
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  approved_at TIMESTAMPTZ DEFAULT NULL
);

CREATE INDEX IF NOT EXISTS idx_payments_status ON payment_requests(status, created_at DESC);

-- Enable Row Level Security so public Supabase PostgREST anon key cannot read sensitive tables
-- (Backend connects with Postgres/Service role via Transaction Pooler)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE tryout_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE ebooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_requests ENABLE ROW LEVEL SECURITY;
