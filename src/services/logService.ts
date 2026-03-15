import { pool } from '../db';
import type { LogEntry } from '../types';

export const logService = {
  async list(userId: string): Promise<LogEntry[]> {
    const { rows } = await pool.query<LogEntry>(
      'SELECT * FROM log_entries WHERE user_id = $1 ORDER BY date DESC, created_at DESC',
      [userId]
    );
    return rows;
  },

  async create(userId: string, body: Partial<LogEntry>): Promise<LogEntry> {
    const { rows } = await pool.query<LogEntry>(
      `INSERT INTO log_entries (user_id, date, description, pillar, hours, validator)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [userId, body.date ?? new Date().toISOString().slice(0, 10),
       body.description ?? '', body.pillar ?? '', body.hours ?? 0, body.validator ?? '']
    );
    return rows[0];
  },

  async update(userId: string, id: string, body: Partial<LogEntry>): Promise<LogEntry> {
    const allowed = ['date', 'description', 'pillar', 'hours', 'validator'] as const;
    const fields = allowed.filter((k) => k in body);
    const sets = fields.map((k, i) => `${k} = $${i + 3}`).join(', ');
    const values = fields.map((k) => (body as Record<string, unknown>)[k]);
    const { rows } = await pool.query<LogEntry>(
      `UPDATE log_entries SET ${sets} WHERE id = $1 AND user_id = $2 RETURNING *`,
      [id, userId, ...values]
    );
    if (!rows[0]) throw Object.assign(new Error('Entry not found'), { statusCode: 404 });
    return rows[0];
  },

  async remove(userId: string, id: string): Promise<void> {
    await pool.query('DELETE FROM log_entries WHERE id = $1 AND user_id = $2', [id, userId]);
  },
};
