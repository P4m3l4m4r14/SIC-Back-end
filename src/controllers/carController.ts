import { Request, Response, NextFunction } from 'express';
import { Car } from '../models/carModel';
import { Driver } from '../models/driverModel';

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
