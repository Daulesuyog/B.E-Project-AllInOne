import express from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { createAssignment, getAssignments, updateAssignment, deleteAssignment } from '../controllers/assignmentController.js';

const router = express.Router();

router.use(authenticate);

router.get('/', getAssignments);
router.post('/', requireRole('teacher', 'admin'), createAssignment);
router.put('/:id', requireRole('teacher', 'admin'), updateAssignment);
router.delete('/:id', requireRole('teacher', 'admin'), deleteAssignment);

export default router;
