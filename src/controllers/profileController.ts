import type { Request, Response, NextFunction } from 'express';
import { profileService } from '../services/profileService';

export async function getProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const profile = await profileService.getById(req.user!.sub);
    res.json({ data: profile });
  } catch (err) { next(err); }
}

export async function updateProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const profile = await profileService.update(req.user!.sub, req.body);
    res.json({ data: profile });
  } catch (err) { next(err); }
}
