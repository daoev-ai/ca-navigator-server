-- Sample activation codes for development/testing
INSERT INTO activation_codes (code, tier) VALUES
  ('YET-TEST-VIP1', 'vip'),
  ('YET-TEST-VIP2', 'vip'),
  ('PRO-TEST-PRO1', 'pro'),
  ('PRO-TEST-PRO2', 'pro')
ON CONFLICT (code) DO NOTHING;
