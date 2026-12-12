import { Router } from 'express';
import { allowRoles, protect } from '../middleware/auth.js';
import { dashboardStats, listUsers, toggleLock } from '../controllers/adminController.js';

const router = Router();
router.use(protect, allowRoles('admin'));
router.get('/stats', dashboardStats);
router.get('/users', listUsers);
router.patch('/users/:id/toggle-lock', toggleLock);
export default router;
