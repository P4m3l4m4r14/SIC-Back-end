import { Router } from 'express';
import { editPassword } from '../controllers/profileController';
import { authenticateToken } from '../middleware/authMiddleware';

const profileRoutes = Router();

profileRoutes.post('/editar-senha', authenticateToken, editPassword);

export { profileRoutes };