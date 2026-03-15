import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { listLogs, createLogEntry, updateLogEntry, deleteLogEntry } from '../controllers/logController';

const router = Router();
router.use(authenticate);
router.get('/',       listLogs);
router.post('/',      createLogEntry);
router.patch('/:id',  updateLogEntry);
router.delete('/:id', deleteLogEntry);
export default router;
