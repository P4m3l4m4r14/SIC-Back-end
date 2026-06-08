import { Router } from 'express';
import { registerCar } from '../controllers/carController';

const carRoutes = Router();

carRoutes.post('/', registerCar);

export { carRoutes };
