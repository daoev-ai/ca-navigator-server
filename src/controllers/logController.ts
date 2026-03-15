import type { Request, Response, NextFunction } from 'express';
import { logService } from '../services/logService';

export async function listLogs(req: Request, res: Response, next: NextFunction) {
  try {
    const entries = await logService.list(req.user!.sub);
    res.json({ data: entries });
  } catch (err) { next(err); }
}

export async function createLogEntry(req: Request, res: Response, next: NextFunction) {
  try {
    const entry = await logService.create(req.user!.sub, req.body);
    res.status(201).json({ data: entry });
  } catch (err) { next(err); }
}

export async function updateLogEntry(req: Request, res: Response, next: NextFunction) {
  try {
    const entry = await logService.update(req.user!.sub, req.params.id, req.body);
    res.json({ data: entry });
  } catch (err) { next(err); }
}

export async function deleteLogEntry(req: Request, res: Response, next: NextFunction) {
  try {
    await logService.remove(req.user!.sub, req.params.id);
    res.status(204).send();
  } catch (err) { next(err); }
}
