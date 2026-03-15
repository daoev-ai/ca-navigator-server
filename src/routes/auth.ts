import { Router } from 'express';
import { signUp, signIn, refresh, signOut } from '../controllers/authController';

const router = Router();
router.post('/signup',  signUp);
router.post('/signin',  signIn);
router.post('/refresh', refresh);
router.post('/signout', signOut);
export default router;
