import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/authenticate';
import { validate } from '../middleware/validate';
import { listLogs, createLogEntry, updateLogEntry, deleteLogEntry } from '../controllers/logController';
import { pool } from '../db';

const router = Router();
router.use(authenticate);

const CreateLogSchema = z.object({
  date:        z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD')
                .refine((d) => new Date(d) <= new Date(), 'Date cannot be in the future')
                .default(() => new Date().toISOString().slice(0, 10)),
  description: z.string().trim().min(1, 'Description is required').max(500),
  pillar:      z.enum(['VPS', 'PD', 'PF', 'EE', '']).default(''),
  hours:       z.number().min(0.1, 'Hours must be at least 0.1').max(24),
  validator:   z.string().trim().max(100).default(''),
});

const UpdateLogSchema = z.object({
  date:        z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  description: z.string().trim().min(1).max(500).optional(),
  pillar:      z.enum(['VPS', 'PD', 'PF', 'EE', '']).optional(),
  hours:       z.number().min(0.1).max(24).optional(),
  validator:   z.string().trim().max(100).optional(),
});

router.get('/',       listLogs);

// POST: enforce free-tier 5-row limit on the server
router.post('/', validate(CreateLogSchema), async (req, res, next) => {
  try {
    const { tier } = req.user!;
    if (tier === 'free') {
      const { rows } = await pool.query<{ count: string }>(
        'SELECT COUNT(*) FROM log_entries WHERE user_id = $1',
        [req.user!.sub]
      );
      if (parseInt(rows[0].count, 10) >= 5) {
        res.status(403).json({
          error: {
            code: 'FORBIDDEN',
            message: 'Free accounts are limited to 5 log entries. Enter your activation code for unlimited access.',
          },
          meta: { request_id: (req as typeof req & { requestId?: string }).requestId },
        });
        return;
      }
    }
    next();
  } catch (err) { next(err); }
}, createLogEntry);

router.patch('/:id',  validate(UpdateLogSchema), updateLogEntry);
router.delete('/:id', deleteLogEntry);

export default router;
