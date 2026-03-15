import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { listStudents, getStudent, generateCodes, listCodes } from '../controllers/advisorController';

const router = Router();
router.use(authenticate, authorize('advisor'));
router.get('/students',        listStudents);
router.get('/students/:id',    getStudent);
router.post('/codes/generate', generateCodes);
router.get('/codes',           listCodes);
export default router;
