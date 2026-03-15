-- Auto-update helper
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TABLE IF NOT EXISTS profiles (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  name         TEXT        NOT NULL DEFAULT '',
  email        TEXT        NOT NULL UNIQUE,
  password_hash TEXT       NOT NULL,
  parent_email TEXT        NOT NULL DEFAULT '',
  medal_target TEXT        NOT NULL DEFAULT 'gold'
                           CHECK (medal_target IN ('bronze', 'silver', 'gold')),
  target_date  DATE        NOT NULL DEFAULT (CURRENT_DATE + INTERVAL '24 months'),
  tier         TEXT        NOT NULL DEFAULT 'free'
                           CHECK (tier IN ('free', 'vip', 'pro')),
  role         TEXT        NOT NULL DEFAULT 'student'
                           CHECK (role IN ('student', 'advisor')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
