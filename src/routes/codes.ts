import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { activateCode } from '../controllers/codeController';

const router = Router();
router.use(authenticate);
router.post('/activate', activateCode);
export default router;
