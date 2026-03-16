import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/authenticate';
import { validate } from '../middleware/validate';
import { getProfile, updateProfile } from '../controllers/profileController';

const router = Router();
router.use(authenticate);

const UpdateProfileSchema = z.object({
  name:         z.string().trim().min(1).max(100).optional(),
  parent_email: z.string().trim().toLowerCase().email().optional().or(z.literal('')),
  medal_target: z.enum(['bronze', 'silver', 'gold']).optional(),
  target_date:  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD').optional(),
});

router.get('/me',   getProfile);
router.patch('/me', validate(UpdateProfileSchema), updateProfile);

export default router;
