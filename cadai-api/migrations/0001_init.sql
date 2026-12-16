-- CadAI backend schema (Cloudflare D1 / SQLite)

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  paddle_customer_id TEXT,
  trial_used INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS login_codes (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  used INTEGER NOT NULL DEFAULT 0,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS login_codes_email ON login_codes(email, created_at);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);

-- One row per paid subscription (Paddle) or trial.
CREATE TABLE IF NOT EXISTS subscriptions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  provider TEXT NOT NULL,            -- 'paddle' | 'trial' | 'manual'
  provider_id TEXT UNIQUE,           -- Paddle sub_... id
  plan TEXT NOT NULL,                -- 'byo' | 'standard' | 'pro' | 'teams'
  seats INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL,              -- active | trialing | past_due | paused | canceled
  current_period_end INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS subscriptions_user ON subscriptions(user_id);

-- One license key per subscription; seats = machines it may run on.
CREATE TABLE IF NOT EXISTS licenses (
  id TEXT PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL,
  subscription_id TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS licenses_user ON licenses(user_id);

CREATE TABLE IF NOT EXISTS activations (
  id TEXT PRIMARY KEY,
  license_id TEXT NOT NULL,
  machine_hash TEXT NOT NULL,
  machine_name TEXT,
  app_version TEXT,
  last_seen INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  UNIQUE (license_id, machine_hash)
);

CREATE TABLE IF NOT EXISTS releases (
  id TEXT PRIMARY KEY,
  version TEXT NOT NULL,
  channel TEXT NOT NULL DEFAULT 'stable',
  platform TEXT NOT NULL DEFAULT 'windows-x64',
  url TEXT NOT NULL,
  sha256 TEXT,
  size INTEGER,
  notes TEXT,
  mandatory INTEGER NOT NULL DEFAULT 0,
  published_at INTEGER NOT NULL,
  UNIQUE (version, channel, platform)
);

CREATE TABLE IF NOT EXISTS ai_usage (
  license_id TEXT NOT NULL,
  period TEXT NOT NULL,              -- YYYY-MM
  requests INTEGER NOT NULL DEFAULT 0,
  input_tokens INTEGER NOT NULL DEFAULT 0,
  output_tokens INTEGER NOT NULL DEFAULT 0,
  cost_micro_usd INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (license_id, period)
);

CREATE TABLE IF NOT EXISTS webhook_events (
  id TEXT PRIMARY KEY,               -- provider event id
  type TEXT NOT NULL,
  received_at INTEGER NOT NULL
);
