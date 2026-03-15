import type { Tier } from '../types';
import { randomBytes } from 'crypto';

export function generateCode(tier: Tier): string {
  const prefix = tier === 'pro' ? 'PRO' : 'YET';
  const rand = randomBytes(4).toString('hex').toUpperCase();
  return `${prefix}-${rand.slice(0, 4)}-${rand.slice(4, 8)}`;
}
