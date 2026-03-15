import type { Request, Response, NextFunction } from 'express';
import { profileService } from '../services/profileService';
import { codeService } from '../services/codeService';

export async function listStudents(_req: Request, res: Response, next: NextFunction) {
  try {
    const students = await profileService.listStudents();
    res.json({ data: students });
  } catch (err) { next(err); }
}

export async function getStudent(req: Request, res: Response, next: NextFunction) {
  try {
    const student = await profileService.getById(req.params.id);
    res.json({ data: student });
  } catch (err) { next(err); }
}

export async function generateCodes(req: Request, res: Response, next: NextFunction) {
  try {
    const codes = await codeService.generate(req.body.tier, req.body.quantity);
    res.status(201).json({ data: codes });
  } catch (err) { next(err); }
}

export async function listCodes(_req: Request, res: Response, next: NextFunction) {
  try {
    const codes = await codeService.list();
    res.json({ data: codes });
  } catch (err) { next(err); }
}
