import { Request, Response, NextFunction } from 'express';
import { createMocks } from 'node-mocks-http';
import { describe, expect, it, jest, beforeEach } from '@jest/globals';
import { registerCar, editCar } from '../controllers/carController'; 
import { Car } from '../models/carModel'; 
import { Driver } from '../models/driverModel'; 
import { supabase } from '../config/supabaseClient'; 

//mocks models
jest.mock('../models/carModel', () => {
  return {
    Car: {
      findByPlate: jest.fn(),
      create: jest.fn(),
      findById: jest.fn()
    }
  };
});

jest.mock('../models/driverModel', () => {
  return {
    Driver: {
      findById: jest.fn(),
      findByUserId: jest.fn(),
      create: jest.fn(),
      updateCarId: jest.fn()
    }
  };
});

//mock supabase
jest.mock('../config/supabaseClient', () => ({
  supabase: {
    from: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    eq: jest.fn().mockImplementation(() => Promise.resolve({ error: null }))
  }
}));

describe('Testes Unitários - CarController', () => {
  let nextFunction: any;

  beforeEach(() => {
    nextFunction = jest.fn();
    jest.clearAllMocks();
  });

  //teste do registo do carro
  describe('registerCar', () => {
    
    it('1. deve retornar 400 se driverId ou plate estiverem faltando', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: { carName: 'Gol', crlv: '123456', kmPerL: 10 }
      });

      await registerCar(req as any, res as any, nextFunction);

      expect(res.statusCode).toBe(400);
      expect(res._getJSONData()).toEqual({ status: 'error', message: 'driverId e plate sao obrigatorios.' });
    });

    it('2. deve retornar 400 se a placa não seguir o formato Mercosul', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: { driverId: 'driver123', plate: 'ABC1234' }
      });

      await registerCar(req as any, res as any, nextFunction);

      expect(res.statusCode).toBe(400);
      expect(res._getJSONData().message).toContain('Placa deve seguir o formato Mercosul');
    });

    it('3. deve retornar 404 se o motorista não for encontrado', async () => {
      (Driver.findById as any).mockResolvedValue(null);

      const { req, res } = createMocks({
        method: 'POST',
        body: { driverId: 'invalidDriver', plate: 'POA4O01' }
      });

      await registerCar(req as any, res as any, nextFunction);

      expect(res.statusCode).toBe(404);
      expect(res._getJSONData()).toEqual({ status: 'error', message: 'Motorista nao encontrado.' });
    });

    it('4. deve retornar 409 se a placa já estiver cadastrada', async () => {
      (Driver.findById as any).mockResolvedValue({ id: 'driver123' });
      (Car.findByPlate as any).mockResolvedValue({ carId: 'car123', plate: 'POA4O01' });

      const { req, res } = createMocks({
        method: 'POST',
        body: { driverId: 'driver123', plate: 'POA4O01' }
      });

      await registerCar(req as any, res as any, nextFunction);

      expect(res.statusCode).toBe(409);
      expect(res._getJSONData()).toEqual({ status: 'error', message: 'Carro ja cadastrado.' });
    });

    it('5. deve retornar 201 e criar o carro com sucesso', async () => {
      (Driver.findById as any).mockResolvedValue({ id: 'driver123' });
      (Car.findByPlate as any).mockResolvedValue(null);
      
      const mockCarInstance = { carId: 'car123', plate: 'POA4O01' };
      (Car.create as any).mockResolvedValue(mockCarInstance);
      (Driver.updateCarId as any).mockResolvedValue(undefined);

      const { req, res } = createMocks({
        method: 'POST',
        body: { driverId: 'driver123', carName: 'Onix', plate: 'POA4O01', crlv: '1234', kmPerL: 12 }
      });

      await registerCar(req as any, res as any, nextFunction);

      expect(res.statusCode).toBe(201);
      expect(Driver.updateCarId).toHaveBeenCalledWith('driver123', 'car123');
      expect(res._getJSONData()).toEqual({ car: mockCarInstance });
    });
  });

  // tste de editar carro
  describe('editCar', () => {

    it('6. deve retornar 400 se o userId não estiver informado', async () => {
      const { req, res } = createMocks({
        method: 'PUT',
        body: { carName: 'Fusca' }
      });

      await editCar(req as any, res as any, nextFunction);

      expect(res.statusCode).toBe(400);
      expect(res._getJSONData()).toEqual({ status: 'error', message: 'Informe o ID do usuario.' });
    });

    it('7. deve retornar 404 se o motorista não for encontrado por userId', async () => {
      (Driver.findByUserId as any).mockResolvedValue(null);

      const { req, res } = createMocks({
        method: 'PUT',
        body: { carName: 'Fusca' }
      });
      (req as any).userId = 'user123';

      await editCar(req as any, res as any, nextFunction);

      expect(res.statusCode).toBe(404);
      expect(res._getJSONData()).toEqual({ status: 'error', message: 'Motorista nao encontrado.' });
    });

    it('8. deve retornar 400 se o motorista não possuir carro cadastrado', async () => {
      (Driver.findByUserId as any).mockResolvedValue({ id: 'driver123', carId: null });

      const { req, res } = createMocks({
        method: 'PUT',
        body: { carName: 'Fusca' }
      });
      (req as any).userId = 'user123';

      await editCar(req as any, res as any, nextFunction);

      expect(res.statusCode).toBe(400);
      expect(res._getJSONData()).toEqual({ status: 'error', message: 'Motorista nao possui carro cadastrado.' });
    });

    it('9. deve retornar 404 se o carro associado ao motorista não for encontrado', async () => {
      (Driver.findByUserId as any).mockResolvedValue({ id: 'driver123', carId: 'car123' });
      (Car.findById as any).mockResolvedValue(null);

      const { req, res } = createMocks({
        method: 'PUT',
        body: { carName: 'Fusca' }
      });
      (req as any).userId = 'user123';

      await editCar(req as any, res as any, nextFunction);

      expect(res.statusCode).toBe(404);
      expect(res._getJSONData()).toEqual({ status: 'error', message: 'Carro nao encontrado.' });
    });

    it('10. deve retornar 400 se o kmPerL for inválido (menor ou igual a zero)', async () => {
      (Driver.findByUserId as any).mockResolvedValue({ id: 'driver123', carId: 'car123' });
      (Car.findById as any).mockResolvedValue({ carId: 'car123' });

      const { req, res } = createMocks({
        method: 'PUT',
        body: { kmPerL: -2 }
      });
      (req as any).userId = 'user123';

      await editCar(req as any, res as any, nextFunction);

      expect(res.statusCode).toBe(400);
      expect(res._getJSONData()).toEqual({ status: 'error', message: 'kmPerL deve ser um numero maior que zero.' });
    });
  });
});