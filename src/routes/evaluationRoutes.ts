import { Router } from 'express';
import { acceptPassenger, listCaronaRequests, listPassengerCaronaRequests, rejectPassenger, requestCarona } from '../controllers/caronaRequestController';
import { evaluateCarona } from '../controllers/evaluationController';

const evaluationRoutes = Router();

evaluationRoutes.get('/solicitacoes/passageiro/:passengerId', listPassengerCaronaRequests);
evaluationRoutes.get('/:caronaId/solicitacoes', listCaronaRequests);
evaluationRoutes.post('/:caronaId/solicitacoes', requestCarona);
evaluationRoutes.patch('/:caronaId/solicitacoes/:passengerId/aceitar', acceptPassenger);
evaluationRoutes.patch('/:caronaId/solicitacoes/:passengerId/negar', rejectPassenger);
evaluationRoutes.post('/:caronaId/avaliacao', evaluateCarona);

export { evaluationRoutes };
