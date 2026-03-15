import type { Request, Response, NextFunction } from 'express';
import { auditService } from '../services/auditService';

export async function listAudit(req: Request, res: Response, next: NextFunction) {
  try {
    const entries = await auditService.list(req.user!.sub);
    res.json({ data: entries });
  } catch (err) { next(err); }
}

export async function createAuditEntry(req: Request, res: Response, next: NextFunction) {
  try {
    const entry = await auditService.create(req.user!.sub, req.body);
    res.status(201).json({ data: entry });
  } catch (err) { next(err); }
}

export async function updateAuditEntry(req: Request, res: Response, next: NextFunction) {
  try {
    const entry = await auditService.update(req.user!.sub, req.params.id, req.body);
    res.json({ data: entry });
  } catch (err) { next(err); }
}

export async function deleteAuditEntry(req: Request, res: Response, next: NextFunction) {
  try {
    await auditService.remove(req.user!.sub, req.params.id);
    res.status(204).send();
  } catch (err) { next(err); }
}
