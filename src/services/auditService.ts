import { pool } from '../db';
import type { AuditEntry } from '../types';

export const auditService = {
  async list(userId: string): Promise<AuditEntry[]> {
    const { rows } = await pool.query<AuditEntry>(
      'SELECT * FROM audit_entries WHERE user_id = $1 ORDER BY sort_order, created_at',
      [userId]
    );
    return rows;
  },

  async create(userId: string, body: Partial<AuditEntry>): Promise<AuditEntry> {
    const { rows } = await pool.query<AuditEntry>(
      `INSERT INTO audit_entries (user_id, activity, pillar, frequency, duration, validator, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [userId, body.activity ?? '', body.pillar ?? '', body.frequency ?? 0,
       body.duration ?? 0, body.validator ?? '', body.sort_order ?? 0]
    );
    return rows[0];
  },

  async update(userId: string, id: string, body: Partial<AuditEntry>): Promise<AuditEntry> {
    const allowed = ['activity', 'pillar', 'frequency', 'duration', 'validator', 'sort_order'] as const;
    const fields = allowed.filter((k) => k in body);
    const sets = fields.map((k, i) => `${k} = $${i + 3}`).join(', ');
    const values = fields.map((k) => (body as Record<string, unknown>)[k]);
    const { rows } = await pool.query<AuditEntry>(
      `UPDATE audit_entries SET ${sets} WHERE id = $1 AND user_id = $2 RETURNING *`,
      [id, userId, ...values]
    );
    if (!rows[0]) throw Object.assign(new Error('Entry not found'), { statusCode: 404 });
    return rows[0];
  },

  async remove(userId: string, id: string): Promise<void> {
    await pool.query('DELETE FROM audit_entries WHERE id = $1 AND user_id = $2', [id, userId]);
  },
};
