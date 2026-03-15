// ── Domain types (server-local copy — kept in sync with client/src/types/index.ts) ──

export type MedalLevel = 'bronze' | 'silver' | 'gold';
export type Pillar = 'VPS' | 'PD' | 'PF' | 'EE';
export type Tier = 'free' | 'vip' | 'pro';
export type Role = 'student' | 'advisor';
export type StudentStatus = 'no_data' | 'no_target' | 'on_track' | 'at_risk' | 'behind' | 'complete';

export interface Profile {
  id: string;
  name: string;
  email: string;
  parent_email: string;
  medal_target: MedalLevel;
  target_date: string;
  tier: Tier;
  role: Role;
  created_at: string;
  updated_at: string;
}

export interface AuditEntry {
  id: string;
  user_id: string;
  activity: string;
  pillar: Pillar | '';
  frequency: number;
  duration: number;
  validator: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface LogEntry {
  id: string;
  user_id: string;
  date: string;
  description: string;
  pillar: Pillar | '';
  hours: number;
  validator: string;
  created_at: string;
  updated_at: string;
}

export interface ActivationCode {
  id: string;
  code: string;
  tier: 'vip' | 'pro';
  used_by: string | null;
  used_at: string | null;
  created_at: string;
}

// Medal hour requirements
export const MEDAL_REQUIREMENTS: Record<MedalLevel, Record<Pillar, number>> = {
  bronze: { VPS: 100, PD: 50,  PF: 50,  EE: 100 },
  silver: { VPS: 200, PD: 100, PF: 100, EE: 200 },
  gold:   { VPS: 400, PD: 200, PF: 200, EE: 400 },
};

export interface ApiSuccess<T> { data: T }
export interface ApiError     { error: string }
export type ApiResponse<T> = ApiSuccess<T> | ApiError;
