import { Router } from 'express';
import { registerDriver } from '../controllers/driverController';

const driverRoutes = Router();

driverRoutes.post('/', registerDriver);

export { driverRoutes };
