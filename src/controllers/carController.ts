import { Request, Response, NextFunction } from 'express';
import { Car } from '../models/carModel';
import { Driver } from '../models/driverModel';
import { CustomRequest } from '../middleware/authMiddleware';
import { supabase } from '../config/supabaseClient';

export async function registerCar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { driverId, carName, plate, crlv, kmPerL } = req.body;
    const normalizedPlate = plate?.toUpperCase();

    if (!driverId || !normalizedPlate) {
      res.status(400).json({ status: 'error', message: 'driverId e plate sao obrigatorios.' });
      return;
    }

    // Validar formato de placa Mercosul: AAA0A00 (3 letras, 1 dígito, 1 letra, 2 dígitos)
    const mercosulRegex = /^[A-Z]{3}\d[A-Z]\d{2}$/;
    if (!mercosulRegex.test(normalizedPlate)) {
      res.status(400).json({ status: 'error', message: 'Placa deve seguir o formato Mercosul: AAA0A00 (ex: POA4O01).' });
      return;
    }

    if (!await Driver.findById(driverId)) {
      res.status(404).json({ status: 'error', message: 'Motorista nao encontrado.' });
      return;
    }

    if (await Car.findByPlate(normalizedPlate)) {
      res.status(409).json({ status: 'error', message: 'Carro ja cadastrado.' });
      return;
    }

    const car = await Car.create({ driverId, carName, plate: normalizedPlate, crlv, kmPerL });
    await Driver.updateCarId(driverId, car.carId);

    res.status(201).json({ car });
  } catch (error) {
    next(error);
  }
}

export async function editCar(req: CustomRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.userId;

    if (!userId) {
      res.status(400).json({ status: 'error', message: 'Informe o ID do usuario.' });
      return;
    }

    const driver = await Driver.findByUserId(userId);
    if (!driver) {
      res.status(404).json({ status: 'error', message: 'Motorista nao encontrado.' });
      return;
    }

    if (!driver.carId) {
      res.status(400).json({ status: 'error', message: 'Motorista nao possui carro cadastrado.' });
      return;
    }

    const car = await Car.findById(driver.carId);
    if (!car) {
      res.status(404).json({ status: 'error', message: 'Carro nao encontrado.' });
      return;
    }

    const { carName, plate, crlv, kmPerL } = req.body;
    const updateData: Record<string, string | number> = {};

    if (carName) {
      updateData.car_name = carName;
    }

    if (plate) {
      const normalizedPlate = String(plate).toUpperCase();
      
      // Validar formato de placa Mercosul: AAA0A00 (3 letras, 1 dígito, 1 letra, 2 dígitos)
      const mercosulRegex = /^[A-Z]{3}\d[A-Z]\d{2}$/;
      if (!mercosulRegex.test(normalizedPlate)) {
        res.status(400).json({ status: 'error', message: 'Placa deve seguir o formato Mercosul: AAA0A00 (ex: POA4O01).' });
        return;
      }

      const existingCar = await Car.findByPlate(normalizedPlate);

      if (existingCar && existingCar.carId !== car.carId) {
        res.status(409).json({ status: 'error', message: 'Placa ja cadastrada.' });
        return;
      }

      updateData.plate = normalizedPlate;
    }

    if (crlv) {
      updateData.crlv = crlv;
    }

    if (kmPerL !== undefined && kmPerL !== null && kmPerL !== '') {
      const numericKmPerL = Number(kmPerL);

      if (!Number.isFinite(numericKmPerL) || numericKmPerL <= 0) {
        res.status(400).json({ status: 'error', message: 'kmPerL deve ser um numero maior que zero.' });
        return;
      }

      updateData.km_per_l = numericKmPerL;
    }

    if (Object.keys(updateData).length === 0) {
      res.status(400).json({ status: 'error', message: 'Informe pelo menos um campo para atualizar.' });
      return;
    }

    const { error } = await supabase
      .from('carro')
      .update(updateData)
      .eq('car_id', car.carId);

    if (error) {
      throw error;
    }

    res.status(200).json({ status: 'success', message: 'Carro atualizado com sucesso.' });
  } catch (error) {
    next(error);
  }
}