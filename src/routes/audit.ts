import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { listAudit, createAuditEntry, updateAuditEntry, deleteAuditEntry } from '../controllers/auditController';

const router = Router();
router.use(authenticate);
router.get('/',       listAudit);
router.post('/',      createAuditEntry);
router.patch('/:id',  updateAuditEntry);
router.delete('/:id', deleteAuditEntry);
export default router;
