import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { validate } from '../middleware/validate';
import { listStudents, getStudent, generateCodes, listCodes } from '../controllers/advisorController';

const router = Router();
router.use(authenticate, authorize('advisor'));

const GenerateCodesSchema = z.object({
  tier:     z.enum(['vip', 'pro']),
  quantity: z.number().int().min(1, 'At least 1 code required').max(500, 'Maximum 500 codes per batch'),
});

router.get('/students',        listStudents);
router.get('/students/:id',    getStudent);
router.post('/codes/generate', validate(GenerateCodesSchema), generateCodes);
router.get('/codes',           listCodes);

export default router;
