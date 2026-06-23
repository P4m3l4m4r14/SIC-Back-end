import { Router } from 'express';
import { calcularValorCarona, criarCarona } from '../controllers/caronaController';

const caronaRoutes = Router();

//caronaRoutes.post('/calcular-valor', calcularValorCarona);
caronaRoutes.post('/criar-carona', criarCarona);

export { caronaRoutes };