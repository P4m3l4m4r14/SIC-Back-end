import { Request, Response, NextFunction } from 'express';
import {
  listarCaronas,
  calcularValorCarona,
  criarCarona,
  executarCarona,
  finalizarCarona
} from '../caronaController'; 
import { Carona } from '../../models/caronaModel'; 
import { Car } from '../../models/carModel'; 

// Mock dos modelos
jest.mock('../../models/caronaModel');
jest.mock('../../models/carModel'); 

describe('Carona Controller Unit Tests', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let next: jest.Mock;

    beforeEach(() => {
        req = {
        query: {},
        body: {},
        params: {}
    };
    res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
    };
    
    next = jest.fn();
    jest.clearAllMocks();
  });


  // Testes para listarCaronas
  
    // Teste 1
    it('1- listarCaronas deve retornar 200 e chamar listDetailed com os filtros corretos', async () => {
        req.query = { origem: 'Sobral', destino: 'Santa Quitéria' };
        const mockCaronas = [{ id: '1', origem: 'Sobral', destino: 'Santa Quitéria' }];
        (Carona.listDetailed as jest.Mock).mockResolvedValue(mockCaronas);

        await listarCaronas(req as Request, res as Response, next as NextFunction);

        expect(Carona.listDetailed).toHaveBeenCalledWith({
        origem: 'Sobral',
        destino: 'Santa Quitéria',
        data: undefined,
        status: undefined,
        driverId: undefined
        });
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({ caronas: mockCaronas });
    });

    // Teste 2
    it('2- listarCaronas deve chamar o middleware next ao acontecer algum errp no BD', async () => {
        const error = new Error('Erro de conexão');
        (Carona.listDetailed as jest.Mock).mockRejectedValue(error);

        await listarCaronas(req as Request, res as Response, next as NextFunction);

        expect(next).toHaveBeenCalledWith(error);
    });

    
    
    // Testes para calcularValorCarona
    
    // Teste 3
    it('3- calcularValorCarona deve retornar 400 se idCarro ou km rodados estiverem sem nada', async () => {
        req.body = { idCarro: '123' }; // Falta os km Roodados

        await calcularValorCarona(req as Request, res as Response, next as NextFunction);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
        status: 'error',
        message: 'idCarro e kmRodados sao obrigatorios.'
        });
    });

    // Teste 4
    it('4- calcularValorCarona deve retornar 404 se o carro correspondente não for encontrado', async () => {
        req.body = { idCarro: 'nao-existe', kmRodados: '100' };
        (Car.findById as jest.Mock).mockResolvedValue(null);

        await calcularValorCarona(req as Request, res as Response, next as NextFunction);

        expect(Car.findById).toHaveBeenCalledWith('nao-existe');
        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({
        status: 'error',
        message: 'Carro nao encontrado.'
        });
    });

    // Teste 5
    it('5- calcularValorCarona deve retornar 200 e calcular os valores corretamente com dados válidos', async () => {
        req.body = {
        idCarro: 'carro-1',
        kmRodados: 100,
        precoCombustivel: 6.00,
        maxPassageiros: 4
        };
        // Consumo: 10km/L
        (Car.findById as jest.Mock).mockResolvedValue({ id: 'carro-1', kmPerL: 10 });

        await calcularValorCarona(req as Request, res as Response, next as NextFunction);

        // custoCombustivel: (100 / 10) * 6.00 = 60.00
        // valorPorPassageiro: 60.00 / 4 = 15.00
        // emissaoCarbono: 100 * 0.12 = 12.00

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
        status: 'success',
        custoTotalCombustivel: 60.00,
        valorPorPassageiro: 15.00,
        emissaoCarbonoKg: 12.00
        });
    });


    // Testes para criarCarona
    
    // Teste 6
    it('6- criarCarona deve retornar 400 se algum campo obrigatório estiver ausente', async () => {
        req.body = { idMotorista: 'm-1' }; // Faltam alguns campos obrigatórios

        await criarCarona(req as Request, res as Response, next as NextFunction);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
        status: 'error',
        message: 'Campos obrigatorios faltando.'
        });
    });

    // Teste 7
    it('7- criarCarona deve retornar 404 se o carro associado não for encontrado', async () => {
        req.body = {
        idMotorista: 'm-1',
        idCarro: 'carro-invalido',
        kmRodados: 50,
        cepInicial: '12345-678',
        cepFinal: '87654-321',
        dataCarona: '2026-07-01',
        horaCarona: '14:00'
        };
        (Car.findById as jest.Mock).mockResolvedValue(null);

        await criarCarona(req as Request, res as Response, next as NextFunction);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({
        status: 'error',
        message: 'Carro nao encontrado.'
        });
    });


    // Teste 8
    it('8- criarCarona deve calcular o valor sugerido de combustível se for colocado e criar a carona com status 201', 
        async () => {
            req.body = {
            idMotorista: 'm-1',
            idCarro: 'carro-1',
            kmRodados: 100,
            cepInicial: '12345-000',
            cepFinal: '12345-999',
            dataCarona: '2026-07-01',
            horaCarona: '10:00',
            maxPassageiros: 5
            // valorPorPassageiro está indefinido para essa opção
        };

        const mockCar = { id: 'carro-1', kmPerL: 10 };
        (Car.findById as jest.Mock).mockResolvedValue(mockCar);

        const mockNovaCarona = { id: 'carona-123', status: 'pendente' };
        (Carona.create as jest.Mock).mockResolvedValue(mockNovaCarona);

        await criarCarona(req as Request, res as Response, next as NextFunction);


        // Custo estimado do combustível: (100 / 10) * 6.00 = 60.00
        // passageiros: 5
        // valorSugerido: 60.00 / 5 = 12.00

        expect(Carona.create).toHaveBeenCalledWith({
            idMotorista: 'm-1',
            idCarro: 'carro-1',
            status: 'pendente',
            valorPorPassageiro: 12.00,
            kmRodados: 100,
            maxPassageiros: 5,
            cepInicial: '12345-000',
            cepFinal: '12345-999',
            dataCarona: '2026-07-01',
            horaCarona: '10:00'
        });
        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith({
            status: 'success',
            message: 'Carona criada com sucesso!',
            carona: mockNovaCarona
        });
    });



    // Testes para executarCarona

    // Teste 9
    it('9- executarCarona deve atualizar o status para "em_andamento" se a carona existir', async () => {
        req.params = { caronaId: 'carona-1' };
        
        (Carona.findById as jest.Mock).mockResolvedValue({ id: 'carona-1', status: 'pendente' });
        (Carona.updateStatus as jest.Mock).mockResolvedValue({ id: 'carona-1', status: 'em_andamento' });

        await executarCarona(req as Request, res as Response, next as NextFunction);

        expect(Carona.findById).toHaveBeenCalledWith('carona-1');
        expect(Carona.updateStatus).toHaveBeenCalledWith('carona-1', 'em_andamento');
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
        status: 'success',
        message: 'Carona iniciada!',
        carona: { id: 'carona-1', status: 'em_andamento' }
        });
    });


        // Testes para finalizarCarona
    // Teste 10
    it('10- finalizarCarona deve retornar 404 se a carona a ser finalizada não existir', async () => {
        req.params = { caronaId: 'carona-inexistente' };
        (Carona.findById as jest.Mock).mockResolvedValue(null);

        await finalizarCarona(req as Request, res as Response, next as NextFunction);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({
        status: 'error',
        message: 'Carona nao encontrada.'
        });
        expect(Carona.updateStatus).not.toHaveBeenCalled();
    });
});