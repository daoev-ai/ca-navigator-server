import type { Request, Response, NextFunction } from 'express';
import { authService } from '../services/authService';

export async function signUp(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await authService.signUp(req.body);
    res.status(201).json({ data: result });
  } catch (err) { next(err); }
}

export async function signIn(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await authService.signIn(req.body);
    res.json({ data: result });
  } catch (err) { next(err); }
}

export async function refresh(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await authService.refresh(req.body.refreshToken);
    res.json({ data: result });
  } catch (err) { next(err); }
}

export async function signOut(_req: Request, res: Response) {
  res.json({ data: { message: 'Signed out' } });
}
