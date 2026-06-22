import { Request, Response, NextFunction } from 'express';
import { Car } from '../models/carModel';
import { Driver } from '../models/driverModel';
import { CustomRequest } from '../middleware/authMiddleware';
import { supabase } from '../config/supabaseClient';

export async function registerCar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { driverId, carName, maxPassengers, plate, crlv, kmPerL } = req.body;
    const normalizedPlate = plate?.toUpperCase();

    if (!driverId || !normalizedPlate) {
      res.status(400).json({ status: 'error', message: 'driverId e plate são obrigatórios.' });
      return;
    }

    if (!await Driver.findById(driverId)) {
      res.status(404).json({ status: 'error', message: 'Motorista não encontrado.' });
      return;
    }

    if (await Car.findByPlate(normalizedPlate)) {
      res.status(409).json({ status: 'error', message: 'Carro já cadastrado.' });
      return;
    }

    const car = await Car.create({ driverId, carName, maxPassengers, plate: normalizedPlate, crlv, kmPerL });
    await Driver.updateCarId(driverId, car.carId);

    res.status(201).json({ car });
  } catch (error) {
    next(error);
  }
}

export async function editCar(req: CustomRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.userId;

    let driver = null;
    
    if(userId){
      driver = await Driver.findById(userId);
      if(!driver){
        res.status(400).json({error: 'Motorista não encontrado'})
        return;
      }
    }else{
      res.status(400).json({error: 'Informe o ID do usuário'})
      return;
    }

    let car = null;
    if(driver.carId){
      car = await Car.findById(driver.carId);
      if(!car){
        res.status(400).json({error: 'Carro não encontrado'})
        return;
      }
    }else{
      res.status(400).json({error: 'Motorista não possui carro cadastrado'})
      return;
    }

    const { carName, maxPassengers, plate, crlv, kmPerL } = req.body;

    if(!carName && !plate && !crlv && !kmPerL){
      res.status(400).json({error: 'Informe pelo menos um campo para atualizar'})
      return;
    }

    if(carName){
      supabase.from('carro').update({ car_name: carName }).eq('car_id', car.carId);
    }
    if(plate && crlv){
      supabase.from('carro').update({ plate: plate, crlv: crlv }).eq('car_id', car.carId);
    }
    if(kmPerL){
      supabase.from('carro').update({ km_per_l: kmPerL }).eq('car_id', car.carId);
    }

    res.status(200).json({ status: 'success', message: 'Carro atualizado com sucesso.' });
    return;
  } catch (error) {
    next(error);
  }
}