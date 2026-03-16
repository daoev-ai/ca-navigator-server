/**
 * Email service using Resend.
 * Used by parentDigest job to send weekly progress emails.
 */
import { Resend } from 'resend';
import { logger } from '../lib/logger';

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM   = process.env.EMAIL_FROM ?? 'Y.E.T. Navigator <digest@yet-navigator.com>';

interface DigestEmailParams {
  to: string;
  studentName: string;
  medalTarget: string;
  overallPct: number;
  logged: Record<string, number>;
  required: Record<string, number>;
  status: string;
  weeksRemaining: number;
}

export const emailService = {
  async sendParentDigest(params: DigestEmailParams): Promise<void> {
    const { to, studentName, medalTarget, overallPct, logged, required, status, weeksRemaining } = params;

    const subject = `${studentName}'s Congressional Award Progress — ${overallPct}%`;

    const html = `
      <h2>${studentName}'s Weekly Progress</h2>
      <p><strong>Medal Target:</strong> ${medalTarget.toUpperCase()}</p>
      <p><strong>Overall Progress:</strong> ${overallPct}%</p>
      <p><strong>Status:</strong> ${status}</p>
      <table border="1" cellpadding="8" style="border-collapse:collapse">
        <tr><th>Pillar</th><th>Logged</th><th>Required</th></tr>
        <tr><td>VPS</td><td>${(logged.VPS ?? 0).toFixed(1)}h</td><td>${required.VPS ?? 0}h</td></tr>
        <tr><td>PD</td><td>${(logged.PD ?? 0).toFixed(1)}h</td><td>${required.PD ?? 0}h</td></tr>
        <tr><td>PF</td><td>${(logged.PF ?? 0).toFixed(1)}h</td><td>${required.PF ?? 0}h</td></tr>
        <tr><td>EE</td><td>${(logged.EE ?? 0).toFixed(1)}h</td><td>${required.EE ?? 0}h</td></tr>
      </table>
      <p><strong>Weeks Remaining:</strong> ${Math.round(weeksRemaining)}</p>
      <p style="color:#94A3B8;font-size:12px">Powered by Y.E.T. Congressional Award Navigator</p>
    `;

    const start = Date.now();
    await resend.emails.send({ from: FROM, to, subject, html });

    logger.info('email.sent', 'Parent digest sent', {
      duration_ms: Date.now() - start,
      // Note: do not log email address — log user context only
    });
  },
};
