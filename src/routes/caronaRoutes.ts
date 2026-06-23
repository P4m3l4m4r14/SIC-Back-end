import { Router } from 'express';
import { calcularValorCarona, criarCarona, executarCarona, finalizarCarona, listarCaronas } from '../controllers/caronaController';

const caronaRoutes = Router();

caronaRoutes.get('/', listarCaronas);
caronaRoutes.post('/criar', criarCarona);
caronaRoutes.post('/calcular', calcularValorCarona);
caronaRoutes.patch('/:caronaId/executar', executarCarona);
caronaRoutes.patch('/:caronaId/finalizar', finalizarCarona);

export { caronaRoutes };
