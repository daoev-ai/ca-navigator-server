CREATE TABLE IF NOT EXISTS log_entries (
  id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID         NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  date        DATE         NOT NULL DEFAULT CURRENT_DATE,
  description TEXT         NOT NULL DEFAULT '',
  pillar      TEXT         NOT NULL DEFAULT ''
                           CHECK (pillar IN ('', 'VPS', 'PD', 'PF', 'EE')),
  hours       NUMERIC(5,2) NOT NULL DEFAULT 0
                           CHECK (hours >= 0 AND hours <= 24),
  validator   TEXT         NOT NULL DEFAULT '',
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_log_entries_user        ON log_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_log_entries_user_pillar ON log_entries(user_id, pillar);
CREATE INDEX IF NOT EXISTS idx_log_entries_user_date   ON log_entries(user_id, date DESC);

CREATE TRIGGER log_entries_updated_at
  BEFORE UPDATE ON log_entries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
