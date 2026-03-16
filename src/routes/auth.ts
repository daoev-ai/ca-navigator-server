import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { validate } from '../middleware/validate';
import { signUp, signIn, refresh, signOut } from '../controllers/authController';

const router = Router();

// Rate limiters (per MD-02 rules)
const signinLimiter = rateLimit({
  windowMs: 60_000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: 'RATE_LIMITED', message: 'Too many attempts. Try again in 1 minute.' } },
});

const signupLimiter = rateLimit({
  windowMs: 60_000,
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: 'RATE_LIMITED', message: 'Too many signup attempts. Try again in 1 minute.' } },
});

// Zod schemas
const SignUpSchema = z.object({
  name:     z.string().trim().min(1, 'Name is required').max(100),
  email:    z.string().trim().toLowerCase().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

const SignInSchema = z.object({
  email:    z.string().trim().toLowerCase().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});

const RefreshSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

router.post('/signup',  signupLimiter, validate(SignUpSchema),  signUp);
router.post('/signin',  signinLimiter, validate(SignInSchema),  signIn);
router.post('/refresh', validate(RefreshSchema), refresh);
router.post('/signout', signOut);

export default router;
