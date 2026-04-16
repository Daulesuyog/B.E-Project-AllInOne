import express from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { createQuiz, getQuizzes, updateQuiz, deleteQuiz } from '../controllers/quizController.js';

const router = express.Router();

router.use(authenticate);

router.get('/', getQuizzes);
router.post('/', requireRole('teacher', 'admin'), createQuiz);
router.put('/:id', requireRole('teacher', 'admin'), updateQuiz);
router.delete('/:id', requireRole('teacher', 'admin'), deleteQuiz);

export default router;
