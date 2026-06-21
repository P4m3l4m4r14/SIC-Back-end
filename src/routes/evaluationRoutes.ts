import { Router } from 'express';
import { listCaronaRequests, requestCarona } from '../controllers/caronaRequestController';
import { evaluateCarona } from '../controllers/evaluationController';

const evaluationRoutes = Router();

evaluationRoutes.get('/:caronaId/solicitacoes', listCaronaRequests);
evaluationRoutes.post('/:caronaId/solicitacoes', requestCarona);
evaluationRoutes.post('/:caronaId/avaliacao', evaluateCarona);

export { evaluationRoutes };