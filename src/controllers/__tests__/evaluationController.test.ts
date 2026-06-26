import { Request, Response, NextFunction } from 'express';
import { evaluateCarona } from '../evaluationController';
import { Evaluation } from '../../models/evaluationModel';

// Mock do model Evaluation
jest.mock('../../models/evaluationModel');

describe('Controller de Avaliação - evaluateCarona', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let nextFunction: NextFunction;

  beforeEach(() => {
    mockRequest = {};
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    nextFunction = jest.fn();
    jest.clearAllMocks();
  });

  // Teste 1: caronaId ausente nos parâmetros
  it('1. deve retornar 400 se o caronaId estiver faltando ou vazio', async () => {
    mockRequest = {
      params: { caronaId: '   ' },
      body: { targetId: 'user123', targetType: 'driver', score: 5 },
    };

    await evaluateCarona(mockRequest as Request, mockResponse as Response, nextFunction);

    expect(mockResponse.status).toHaveBeenCalledWith(400);
    expect(mockResponse.json).toHaveBeenCalledWith({
      status: 'error',
      message: 'caronaId, targetType, targetId e score entre 1 e 5 sao obrigatorios.',
    });
  });

  // Teste 2: targetId ausente no corpo da requisição
  it('2. deve retornar 400 se o targetId estiver ausente', async () => {
    mockRequest = {
      params: { caronaId: 'carona123' },
      body: { targetId: '', targetType: 'driver', score: 5 },
    };

    await evaluateCarona(mockRequest as Request, mockResponse as Response, nextFunction);

    expect(mockResponse.status).toHaveBeenCalledWith(400);
  });

  // Teste 3: targetType ausente no corpo da requisição
  it('3. deve retornar 400 se o targetType estiver ausente', async () => {
    mockRequest = {
      params: { caronaId: 'carona123' },
      body: { targetId: 'user123', score: 5 },
    };

    await evaluateCarona(mockRequest as Request, mockResponse as Response, nextFunction);

    expect(mockResponse.status).toHaveBeenCalledWith(400);
  });

  // Teste 4: Nota (score) inválida (menor que 1)
  it('4. deve retornar 400 se a nota (score) for menor que 1', async () => {
    mockRequest = {
      params: { caronaId: 'carona123' },
      body: { targetId: 'user123', targetType: 'driver', score: 0 },
    };

    await evaluateCarona(mockRequest as Request, mockResponse as Response, nextFunction);

    expect(mockResponse.status).toHaveBeenCalledWith(400);
  });

  // Teste 5: Tipo de destino (targetType) inválido
  it('5. deve retornar 400 se o targetType não for "driver" ou "passenger"', async () => {
    mockRequest = {
      params: { caronaId: 'carona123' },
      body: { targetId: 'user123', targetType: 'invalidType', score: 5 },
    };

    await evaluateCarona(mockRequest as Request, mockResponse as Response, nextFunction);

    expect(mockResponse.status).toHaveBeenCalledWith(400);
    expect(mockResponse.json).toHaveBeenCalledWith({
      status: 'error',
      message: 'targetType deve ser driver ou passenger.',
    });
  });

  // Teste 6: Carona não encontrada no banco de dados
  it('6. deve retornar 404 se a carona não existir no banco de dados', async () => {
    jest.spyOn(Evaluation, 'findCarona').mockResolvedValue(null);

    mockRequest = {
      params: { caronaId: 'nonexistentCarona' },
      body: { targetId: 'user123', targetType: 'driver', score: 5 },
    };

    await evaluateCarona(mockRequest as Request, mockResponse as Response, nextFunction);

    expect(Evaluation.findCarona).toHaveBeenCalledWith('nonexistentCarona');
    expect(mockResponse.status).toHaveBeenCalledWith(404);
    expect(mockResponse.json).toHaveBeenCalledWith({
      status: 'error',
      message: 'Carona nao encontrada.',
    });
  });

  // Teste 7: Avaliação do motorista já registrada
  it('7. deve retornar 409 se a avaliação do motorista já tiver sido registrada', async () => {
    const mockCarona = {
      carona_id: 'carona123',
      evaluation_driver: 4,
      evaluation_passenger: null,
    };
    jest.spyOn(Evaluation, 'findCarona').mockResolvedValue(mockCarona);

    mockRequest = {
      params: { caronaId: 'carona123' },
      body: { targetId: 'driver123', targetType: 'driver', score: 5 },
    };

    await evaluateCarona(mockRequest as Request, mockResponse as Response, nextFunction);

    expect(mockResponse.status).toHaveBeenCalledWith(409);
    expect(mockResponse.json).toHaveBeenCalledWith({
      status: 'error',
      message: 'Esta avaliacao ja foi registrada.',
    });
  });

  // Teste 8: Usuário a ser avaliado não encontrado no banco
  it('8. deve retornar 404 se o usuário avaliado não for encontrado no banco de dados', async () => {
    const mockCarona = {
      carona_id: 'carona123',
      evaluation_driver: null,
      evaluation_passenger: null,
    };
    jest.spyOn(Evaluation, 'findCarona').mockResolvedValue(mockCarona);
    jest.spyOn(Evaluation, 'updateDriverAverage').mockResolvedValue(null);

    mockRequest = {
      params: { caronaId: 'carona123' },
      body: { targetId: 'nonexistentDriver', targetType: 'driver', score: 5 },
    };

    await evaluateCarona(mockRequest as Request, mockResponse as Response, nextFunction);

    expect(Evaluation.updateDriverAverage).toHaveBeenCalledWith('nonexistentDriver', 5);
    expect(mockResponse.status).toHaveBeenCalledWith(404);
    expect(mockResponse.json).toHaveBeenCalledWith({
      status: 'error',
      message: 'Usuario avaliado nao encontrado.',
    });
  });

  // Teste 9: Registro bem-sucedido de avaliação
  it('9. deve retornar 200 e os dados da avaliação ao registrar a avaliação com sucesso', async () => {
    const mockCarona = {
      carona_id: 'carona123',
      evaluation_driver: null,
      evaluation_passenger: null,
    };
    const mockAverage = { totalEvaluation: 10, evaluationMedia: 4.5 };
    jest.spyOn(Evaluation, 'findCarona').mockResolvedValue(mockCarona);
    jest.spyOn(Evaluation, 'updateDriverAverage').mockResolvedValue(mockAverage);
    jest.spyOn(Evaluation, 'updateCaronaEvaluation').mockResolvedValue();

    mockRequest = {
      params: { caronaId: 'carona123' },
      body: { targetId: 'driver123', targetType: 'driver', score: 5 },
    };

    await evaluateCarona(mockRequest as Request, mockResponse as Response, nextFunction);

    expect(Evaluation.updateDriverAverage).toHaveBeenCalledWith('driver123', 5);
    expect(Evaluation.updateCaronaEvaluation).toHaveBeenCalledWith('carona123', 'driver', 5);
    expect(mockResponse.status).toHaveBeenCalledWith(200);
    expect(mockResponse.json).toHaveBeenCalledWith({
      message: 'Avaliacao registrada com sucesso.',
      evaluation: {
        caronaId: 'carona123',
        targetType: 'driver',
        targetId: 'driver123',
        score: 5,
        totalEvaluation: 10,
        evaluationMedia: 4.5,
      },
    });
  });

  // Teste 10: Captura de erro no banco (bloco catch)
  it('10. deve chamar a função next com o erro quando ocorrer uma falha inesperada', async () => {
    const mockError = new Error('Falha de conexão com o banco Supabase');
    jest.spyOn(Evaluation, 'findCarona').mockRejectedValue(mockError);

    mockRequest = {
      params: { caronaId: 'carona123' },
      body: { targetId: 'driver123', targetType: 'driver', score: 5 },
    };

    await evaluateCarona(mockRequest as Request, mockResponse as Response, nextFunction);

    expect(nextFunction).toHaveBeenCalledWith(mockError);
  });
});
