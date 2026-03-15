import { pool } from '../db';
import type { Profile } from '../types';

const SELECT = `SELECT id, name, email, parent_email, medal_target, target_date, tier, role, created_at, updated_at FROM profiles`;

export const profileService = {
  async getById(id: string): Promise<Profile> {
    const { rows } = await pool.query<Profile>(`${SELECT} WHERE id = $1`, [id]);
    if (!rows[0]) throw Object.assign(new Error('Profile not found'), { statusCode: 404 });
    return rows[0];
  },

  async update(id: string, body: Partial<Profile>): Promise<Profile> {
    const allowed = ['name', 'parent_email', 'medal_target', 'target_date'] as const;
    const fields = allowed.filter((k) => k in body);
    if (fields.length === 0) throw Object.assign(new Error('Nothing to update'), { statusCode: 400 });

    const sets = fields.map((k, i) => `${k} = $${i + 2}`).join(', ');
    const values = fields.map((k) => (body as Record<string, unknown>)[k]);

    const { rows } = await pool.query<Profile>(
      `UPDATE profiles SET ${sets} WHERE id = $1
       RETURNING id, name, email, parent_email, medal_target, target_date, tier, role, created_at, updated_at`,
      [id, ...values]
    );
    return rows[0];
  },

  async listStudents(): Promise<Profile[]> {
    const { rows } = await pool.query<Profile>(`${SELECT} WHERE role = 'student' ORDER BY name`);
    return rows;
  },
};
