import { pool } from '../db';
import type { ActivationCode, Tier } from '../types';
import { generateCode } from '../utils/codeGenerator';

export const codeService = {
  async activate(userId: string, rawCode: string): Promise<{ tier: Tier }> {
    const code = rawCode.trim().toUpperCase();
    const { rows } = await pool.query<ActivationCode>(
      'SELECT * FROM activation_codes WHERE UPPER(code) = $1',
      [code]
    );
    const record = rows[0];
    if (!record) throw Object.assign(new Error('Invalid activation code'), { statusCode: 400 });
    if (record.used_by) throw Object.assign(new Error('Code already used'), { statusCode: 400 });

    await pool.query(
      'UPDATE activation_codes SET used_by = $1, used_at = NOW() WHERE id = $2',
      [userId, record.id]
    );
    await pool.query('UPDATE profiles SET tier = $1 WHERE id = $2', [record.tier, userId]);

    return { tier: record.tier };
  },

  async generate(tier: Tier, quantity: number): Promise<ActivationCode[]> {
    const codes = Array.from({ length: quantity }, () => ({ code: generateCode(tier), tier }));
    const placeholders = codes.map((_, i) => `($${i * 2 + 1}, $${i * 2 + 2})`).join(', ');
    const values = codes.flatMap((c) => [c.code, c.tier]);
    const { rows } = await pool.query<ActivationCode>(
      `INSERT INTO activation_codes (code, tier) VALUES ${placeholders} RETURNING *`,
      values
    );
    return rows;
  },

  async list(): Promise<ActivationCode[]> {
    const { rows } = await pool.query<ActivationCode>(
      'SELECT * FROM activation_codes ORDER BY created_at DESC'
    );
    return rows;
  },
};
