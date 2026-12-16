-- Every form submission from autogencad.com. /api/submit also creates this table
-- on first use, so running this file by hand is optional.
CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  form_type TEXT NOT NULL,
  name TEXT,
  email TEXT NOT NULL,
  company TEXT,
  topic TEXT,
  role TEXT,
  message TEXT,
  details TEXT,
  resume_key TEXT,
  ip_hash TEXT,
  email_status TEXT
);
CREATE INDEX IF NOT EXISTS leads_created ON leads (created_at);
CREATE INDEX IF NOT EXISTS leads_ip_time ON leads (ip_hash, created_at);
