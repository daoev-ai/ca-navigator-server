import cron from 'node-cron';
import { pool } from '../db';
import { Resend } from 'resend';
import { MEDAL_REQUIREMENTS } from '../types';
import type { Profile, Pillar } from '../types';

const resend = new Resend(process.env.RESEND_API_KEY);

async function sendDigests() {
  const { rows: students } = await pool.query<Profile>(
    `SELECT * FROM profiles WHERE tier = 'pro' AND parent_email != '' AND parent_email IS NOT NULL`
  );

  for (const student of students) {
    const { rows: logs } = await pool.query<{ pillar: string; hours: string }>(
      'SELECT pillar, hours FROM log_entries WHERE user_id = $1',
      [student.id]
    );

    const logged: Record<Pillar, number> = { VPS: 0, PD: 0, PF: 0, EE: 0 };
    for (const log of logs) {
      if (log.pillar in logged) logged[log.pillar as Pillar] += Number(log.hours);
    }

    const req = MEDAL_REQUIREMENTS[student.medal_target];
    const total = Object.values(logged).reduce((a, b) => a + b, 0);
    const totalReq = Object.values(req).reduce((a, b) => a + b, 0);
    const pct = Math.min(100, Math.round((total / totalReq) * 100));

    await resend.emails.send({
      from: process.env.EMAIL_FROM ?? 'CA Navigator <digest@ca-navigator.com>',
      to: student.parent_email,
      subject: `${student.name}'s Congressional Award Progress — ${pct}%`,
      html: `<h2>${student.name}'s Weekly Update</h2><p>Overall: ${pct}%</p>`,
    });
  }
}

// Every Sunday at 9 AM UTC
export function startDigestJob() {
  cron.schedule('0 9 * * 0', sendDigests, { timezone: 'UTC' });
  console.log('Parent digest job scheduled (Sun 09:00 UTC)');
}
