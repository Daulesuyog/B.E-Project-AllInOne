import express from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { getUsers, createUser, updateUser, deleteUser } from '../controllers/userController.js';

const router = express.Router();

router.use(authenticate);
router.use(requireRole('admin', 'teacher'));

router.get('/', getUsers);
router.post('/', createUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

export default router;
