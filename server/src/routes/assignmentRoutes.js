import { Router } from 'express';
import { allowRoles, protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { deleteAssignment, gradeSubmission, listSubmissions, submitAssignment } from '../controllers/assignmentController.js';

const router = Router();
router.use(protect);
router.post('/:id/submit', allowRoles('student'), upload.single('file'), submitAssignment);
router.get('/:id/submissions', allowRoles('teacher', 'admin'), listSubmissions);
router.delete('/:id', allowRoles('teacher', 'admin'), deleteAssignment);
router.put('/submissions/:id/grade', allowRoles('teacher', 'admin'), gradeSubmission);
export default router;
