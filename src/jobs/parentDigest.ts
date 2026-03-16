import cron from 'node-cron';
import { pool } from '../db';
import { MEDAL_REQUIREMENTS } from '../types';
import type { Profile, Pillar } from '../types';
import { emailService } from '../services/emailService';
import { calcLoggedHours, calcOverallProgress, calcStatus } from '../utils/calculations';
import { logger } from '../lib/logger';

async function sendDigests() {
  const { rows: students } = await pool.query<Profile>(
    `SELECT * FROM profiles WHERE tier = 'pro' AND parent_email != '' AND parent_email IS NOT NULL`,
  );

  logger.info('digest.start', 'Starting parent digest job', { metadata: { student_count: students.length } });

  for (const student of students) {
    try {
      const { rows: logs } = await pool.query<{ pillar: string; hours: string }>(
        'SELECT pillar, hours FROM log_entries WHERE user_id = $1',
        [student.id],
      );
      const { rows: audits } = await pool.query(
        'SELECT pillar, frequency, duration FROM audit_entries WHERE user_id = $1',
        [student.id],
      );

      const logEntries = logs.map((l) => ({
        id: '', user_id: student.id, date: '', description: '',
        pillar: l.pillar as Pillar, hours: Number(l.hours),
        validator: '', created_at: '', updated_at: '',
      }));
      const logged = calcLoggedHours(logEntries);

      const velocity: Record<Pillar, number> = { VPS: 0, PD: 0, PF: 0, EE: 0 };
      for (const a of audits) {
        if (a.pillar in velocity) velocity[a.pillar as Pillar] += a.frequency * a.duration;
      }

      const medal   = student.medal_target;
      const req     = MEDAL_REQUIREMENTS[medal];
      const overallPct = calcOverallProgress(logged, medal);
      const status  = calcStatus(logged, velocity, medal, student.target_date ?? null, logs.length);

      const weeksRemaining =
        student.target_date
          ? Math.max(0, (new Date(student.target_date).getTime() - Date.now()) / (7 * 24 * 60 * 60 * 1000))
          : 0;

      await emailService.sendParentDigest({
        to:             student.parent_email!,
        studentName:    student.name,
        medalTarget:    medal,
        overallPct,
        logged:         { VPS: logged.VPS, PD: logged.PD, PF: logged.PF, EE: logged.EE },
        required:       { VPS: req.VPS,    PD: req.PD,    PF: req.PF,    EE: req.EE },
        status,
        weeksRemaining,
      });
    } catch (err) {
      logger.error('digest.error', 'Failed to send digest for student', {
        error: err instanceof Error ? err : { name: 'Error', message: String(err) },
      });
    }
  }

  logger.info('digest.complete', 'Parent digest job finished', { metadata: { student_count: students.length } });
}

// Every Sunday at 9 AM UTC
export function startDigestJob() {
  cron.schedule('0 9 * * 0', sendDigests, { timezone: 'UTC' });
  logger.info('digest.scheduled', 'Parent digest job scheduled (Sun 09:00 UTC)');
}
