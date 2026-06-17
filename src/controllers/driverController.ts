import { Request, Response, NextFunction } from 'express';
import { User } from '../models/userModel';
import { Car } from '../models/carModel';
import { Cnh, Driver } from '../models/driverModel';

export async function registerDriver(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { userId, cnhNumber, crlv, plate, carName } = req.body;
    const normalizedPlate = plate?.toUpperCase();

    if (!userId || !cnhNumber || !crlv || !normalizedPlate || !carName) {
      res.status(400).json({ status: 'error', message: 'userId, cnhNumber, crlv, plate e carName são obrigatórios.' });
      return;
    }

    if (!await User.findById(userId)) {
      res.status(404).json({ status: 'error', message: 'Usuário não encontrado.' });
      return;
    }

    if (await Driver.findByUserId(userId)) {
      res.status(409).json({ status: 'error', message: 'Usuário já cadastrado como motorista.' });
      return;
    }

    if (await Cnh.findByNumber(cnhNumber)) {
      res.status(409).json({ status: 'error', message: 'CNH já cadastrada.' });
      return;
    }

    if (await Car.findByPlate(normalizedPlate)) {
      res.status(409).json({ status: 'error', message: 'Carro já cadastrado.' });
      return;
    }

    await Cnh.create(cnhNumber);
    const driver = await Driver.create(userId, cnhNumber);
    const car = await Car.create({ driverId: driver.id, carName, plate: normalizedPlate, crlv });
    await Driver.updateCarId(driver.id, car.carId);

    res.status(201).json({ driver, car });
  } catch (error) {
    next(error);
  }
}
