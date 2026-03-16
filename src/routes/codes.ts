import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/authenticate';
import { validate } from '../middleware/validate';
import { activateCode } from '../controllers/codeController';

const router = Router();
router.use(authenticate);

const ActivateCodeSchema = z.object({
  // Normalize: trim + uppercase before DB query
  code: z.string().trim().toUpperCase().min(6, 'Code is required').max(20),
});

router.post('/activate', validate(ActivateCodeSchema), activateCode);

export default router;
