import { Router } from 'express';
import { evaluateCarona } from '../controllers/evaluationController';

const evaluationRoutes = Router();

evaluationRoutes.post('/:caronaId/avaliacao', evaluateCarona);

export { evaluationRoutes };
