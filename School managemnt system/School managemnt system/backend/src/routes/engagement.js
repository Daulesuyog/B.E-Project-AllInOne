import express from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { getEngagement, markEngagement } from '../controllers/engagementController.js';

const router = express.Router();

router.use(authenticate);

router.get('/', getEngagement);
router.post('/', requireRole('teacher', 'admin'), markEngagement);

export default router;
