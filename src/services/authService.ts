import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../db';
import type { Profile } from '../types';

interface SignUpInput { name: string; email: string; password: string; }
interface SignInInput { email: string; password: string; }

function makeTokens(profile: Profile) {
  const payload = { sub: profile.id, email: profile.email, role: profile.role, tier: profile.tier };
  // Cast to `any` for expiresIn — jwt accepts '15m'/'7d' strings at runtime but @types uses branded StringValue
  const accessToken  = jwt.sign(payload, process.env.JWT_SECRET!,         { expiresIn: (process.env.JWT_EXPIRES_IN         ?? '15m') as never });
  const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET!, { expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN ?? '7d')  as never });
  return { accessToken, refreshToken, profile };
}

export const authService = {
  async signUp({ name, email, password }: SignUpInput) {
    const hash = await bcrypt.hash(password, 12);
    const { rows } = await pool.query<Profile>(
      `INSERT INTO profiles (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, parent_email, medal_target, target_date, tier, role, created_at, updated_at`,
      [name, email.toLowerCase(), hash]
    );
    return makeTokens(rows[0]);
  },

  async signIn({ email, password }: SignInInput) {
    const { rows } = await pool.query<Profile & { password_hash: string }>(
      'SELECT * FROM profiles WHERE email = $1',
      [email.toLowerCase()]
    );
    const user = rows[0];
    if (!user) throw Object.assign(new Error('Invalid credentials'), { statusCode: 401 });

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) throw Object.assign(new Error('Invalid credentials'), { statusCode: 401 });

    const { password_hash: _, ...profile } = user;
    return makeTokens(profile as Profile);
  },

  async refresh(refreshToken: string) {
    const payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as { sub: string };
    const { rows } = await pool.query<Profile>(
      'SELECT id, name, email, parent_email, medal_target, target_date, tier, role, created_at, updated_at FROM profiles WHERE id = $1',
      [payload.sub]
    );
    if (!rows[0]) throw Object.assign(new Error('User not found'), { statusCode: 401 });
    return makeTokens(rows[0]);
  },
};
