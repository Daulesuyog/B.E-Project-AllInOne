import express from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { getRiskPrediction } from '../controllers/riskController.js';

const router = express.Router();

router.use(authenticate);
router.use(requireRole('teacher', 'admin'));

router.get('/:studentId', getRiskPrediction);

export default router;
