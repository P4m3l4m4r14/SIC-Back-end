import { Router } from 'express';
import { editPassword, editProfile } from '../controllers/profileController';
import { authenticateToken } from '../middleware/authMiddleware';

const profileRoutes = Router();

profileRoutes.post('/editar-senha', authenticateToken, editPassword);
profileRoutes.post('/editar-perfil', authenticateToken, editProfile);

export { profileRoutes };