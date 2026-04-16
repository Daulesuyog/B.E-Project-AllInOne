import express from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { submitAssignment, submitQuiz, getSubmissions, gradeSubmission } from '../controllers/submissionController.js';

const router = express.Router();

router.use(authenticate);

router.get('/', getSubmissions);
router.post('/assignment', requireRole('student'), submitAssignment);
router.post('/quiz', requireRole('student'), submitQuiz);
router.put('/:id/grade', requireRole('teacher', 'admin'), gradeSubmission);

export default router;
