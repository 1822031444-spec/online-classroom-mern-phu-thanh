import { Router } from 'express';
import { allowRoles, protect } from '../middleware/auth.js';
import { deleteMaterial } from '../controllers/materialController.js';

const router = Router();
router.delete('/:id', protect, allowRoles('teacher', 'admin'), deleteMaterial);
export default router;
