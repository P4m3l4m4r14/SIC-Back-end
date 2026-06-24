import { Router } from 'express';
import { editCar, registerCar } from '../controllers/carController';
import { authenticateToken } from '../middleware/authMiddleware';

const carRoutes = Router();

carRoutes.post('/', registerCar);
carRoutes.post('/edit', authenticateToken, editCar);

export { carRoutes };