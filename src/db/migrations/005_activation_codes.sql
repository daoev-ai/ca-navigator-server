CREATE TABLE IF NOT EXISTS activation_codes (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  code       TEXT        NOT NULL UNIQUE,
  tier       TEXT        NOT NULL CHECK (tier IN ('vip', 'pro')),
  used_by    UUID        REFERENCES profiles(id),
  used_at    TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_activation_codes_code
  ON activation_codes(UPPER(code));

CREATE INDEX IF NOT EXISTS idx_activation_codes_unused
  ON activation_codes(tier) WHERE used_by IS NULL;
