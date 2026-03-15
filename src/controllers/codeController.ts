import type { Request, Response, NextFunction } from 'express';
import { codeService } from '../services/codeService';

export async function activateCode(req: Request, res: Response, next: NextFunction) {
  try {
    const profile = await codeService.activate(req.user!.sub, req.body.code);
    res.json({ data: profile });
  } catch (err) { next(err); }
}
