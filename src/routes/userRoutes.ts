import { Router } from 'express';
import { login, register } from '../controllers/userController';

const userRoutes = Router();

userRoutes.post('/login', login);
userRoutes.post('/cadastro', register);

export { userRoutes };
