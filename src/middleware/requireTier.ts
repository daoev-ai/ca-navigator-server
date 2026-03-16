import type { Request, Response, NextFunction } from 'express';
import type { Tier } from '../types';

const TIER_LEVEL: Record<Tier, number> = { free: 0, vip: 1, pro: 2 };

/**
 * Enforce minimum tier on a route.
 * Server-side gate — client UI gates are UX only.
 * Usage: router.post('/audit', authenticate, requireTier('vip'), handler)
 */
export function requireTier(minTier: Tier) {
  return (req: Request, res: Response, next: NextFunction) => {
    const userTier = req.user?.tier ?? 'free';
    if (TIER_LEVEL[userTier] < TIER_LEVEL[minTier]) {
      res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: `This feature requires ${minTier} tier or higher.`,
        },
        meta: { request_id: (req as Request & { requestId?: string }).requestId },
      });
      return;
    }
    next();
  };
}
