CREATE TABLE IF NOT EXISTS audit_entries (
  id         UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID         NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  activity   TEXT         NOT NULL DEFAULT '',
  pillar     TEXT         NOT NULL DEFAULT ''
                          CHECK (pillar IN ('', 'VPS', 'PD', 'PF', 'EE')),
  frequency  NUMERIC(5,2) NOT NULL DEFAULT 0
                          CHECK (frequency >= 0 AND frequency <= 50),
  duration   NUMERIC(5,2) NOT NULL DEFAULT 0
                          CHECK (duration >= 0 AND duration <= 24),
  validator  TEXT         NOT NULL DEFAULT '',
  sort_order INTEGER      NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_entries_user ON audit_entries(user_id);

CREATE TRIGGER audit_entries_updated_at
  BEFORE UPDATE ON audit_entries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
