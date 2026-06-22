import { Router } from 'express';
import { editCar, registerCar } from '../controllers/carController';

const carRoutes = Router();

carRoutes.post('/', registerCar);
carRoutes.post('/edit', editCar);

export { carRoutes };
