import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/authenticate';
import { requireTier } from '../middleware/requireTier';
import { validate } from '../middleware/validate';
import { listAudit, createAuditEntry, updateAuditEntry, deleteAuditEntry } from '../controllers/auditController';

const router = Router();

// All audit routes require auth + VIP tier (server-side enforcement)
router.use(authenticate, requireTier('vip'));

const CreateAuditSchema = z.object({
  activity:   z.string().trim().max(200).default(''),
  pillar:     z.enum(['VPS', 'PD', 'PF', 'EE', '']).default(''),
  frequency:  z.number().min(0).max(50).default(0),
  duration:   z.number().min(0).max(24).default(0),
  validator:  z.string().trim().max(100).default(''),
  sort_order: z.number().int().min(0).default(0),
});

const UpdateAuditSchema = z.object({
  activity:   z.string().trim().max(200).optional(),
  pillar:     z.enum(['VPS', 'PD', 'PF', 'EE', '']).optional(),
  frequency:  z.number().min(0).max(50).optional(),
  duration:   z.number().min(0).max(24).optional(),
  validator:  z.string().trim().max(100).optional(),
  sort_order: z.number().int().min(0).optional(),
});

router.get('/',       listAudit);
router.post('/',      validate(CreateAuditSchema), createAuditEntry);
router.patch('/:id',  validate(UpdateAuditSchema), updateAuditEntry);
router.delete('/:id', deleteAuditEntry);

export default router;
