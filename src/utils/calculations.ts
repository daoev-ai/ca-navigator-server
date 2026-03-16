import { MEDAL_REQUIREMENTS } from '../types';
import type { AuditEntry, LogEntry, MedalLevel, Pillar, StudentStatus } from '../types';

/** Weekly projected hours per pillar from audit entries */
export function calcAuditVelocity(entries: AuditEntry[]): Record<Pillar, number> {
  const v: Record<Pillar, number> = { VPS: 0, PD: 0, PF: 0, EE: 0 };
  for (const e of entries) {
    if (e.pillar && e.pillar in v) v[e.pillar as Pillar] += e.frequency * e.duration;
  }
  return v;
}

/** Total logged hours per pillar */
export function calcLoggedHours(entries: LogEntry[]): Record<Pillar, number> {
  const h: Record<Pillar, number> = { VPS: 0, PD: 0, PF: 0, EE: 0 };
  for (const e of entries) {
    if (e.pillar && e.pillar in h) h[e.pillar as Pillar] += e.hours;
  }
  return h;
}

/** Hours still needed per pillar */
export function calcGap(logged: Record<Pillar, number>, medal: MedalLevel): Record<Pillar, number> {
  const req = MEDAL_REQUIREMENTS[medal];
  return {
    VPS: Math.max(0, req.VPS - logged.VPS),
    PD:  Math.max(0, req.PD  - logged.PD),
    PF:  Math.max(0, req.PF  - logged.PF),
    EE:  Math.max(0, req.EE  - logged.EE),
  };
}

/**
 * Student progress status.
 * IMPORTANT: returns 'no_data' when logEntryCount === 0.
 * Never returns 'on_track' for a student who has logged nothing.
 */
export function calcStatus(
  logged: Record<Pillar, number>,
  velocity: Record<Pillar, number>,
  medal: MedalLevel,
  targetDate: string | null,
  logEntryCount: number,
): StudentStatus {
  // Rule: no log entries → no_data (never show on_track with zero logs)
  if (logEntryCount === 0) return 'no_data';

  // No target date set
  if (!targetDate) return 'no_target';

  const req = MEDAL_REQUIREMENTS[medal];
  const weeksLeft = Math.max(1,
    (new Date(targetDate).getTime() - Date.now()) / (7 * 24 * 60 * 60 * 1000),
  );

  // Check if all requirements are met
  const allComplete = (['VPS', 'PD', 'PF', 'EE'] as Pillar[]).every(
    (p) => logged[p] >= req[p],
  );
  if (allComplete) return 'complete';

  let worst: StudentStatus = 'on_track';
  for (const p of ['VPS', 'PD', 'PF', 'EE'] as Pillar[]) {
    const gap = Math.max(0, req[p] - logged[p]);
    if (gap === 0) continue;
    const needed = gap / weeksLeft;
    if (velocity[p] === 0) { worst = 'behind'; continue; }
    const ratio = velocity[p] / needed;
    if (ratio < 0.7) worst = 'behind';
    else if (ratio < 1 && worst !== 'behind') worst = 'at_risk';
  }
  return worst;
}

/** Overall progress percentage across all pillars (0–100) */
export function calcOverallProgress(logged: Record<Pillar, number>, medal: MedalLevel): number {
  const req = MEDAL_REQUIREMENTS[medal];
  const totalLogged   = logged.VPS + logged.PD + logged.PF + logged.EE;
  const totalRequired = req.VPS + req.PD + req.PF + req.EE;
  if (totalRequired === 0) return 0;
  return Math.min(100, Math.round((totalLogged / totalRequired) * 100));
}
