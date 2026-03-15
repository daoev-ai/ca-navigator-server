-- Promote an existing user to advisor by email.
-- Run after creating the advisor account via the sign-up flow.
-- Usage: psql $DATABASE_URL -f seeds/01_advisor.sql
UPDATE profiles
SET role = 'advisor'
WHERE email = 'sunny@ca-navigator.com';
