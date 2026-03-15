import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { getProfile, updateProfile } from '../controllers/profileController';

const router = Router();
router.use(authenticate);
router.get('/me',   getProfile);
router.patch('/me', updateProfile);
export default router;
