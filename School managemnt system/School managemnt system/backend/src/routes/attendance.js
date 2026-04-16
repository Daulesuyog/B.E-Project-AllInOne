import express from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { getAttendance, markAttendance } from '../controllers/attendanceController.js';

const router = express.Router();

router.use(authenticate);

router.get('/', getAttendance);
router.post('/', requireRole('teacher', 'admin'), markAttendance);

export default router;
