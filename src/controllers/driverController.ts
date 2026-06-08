import { Request, Response, NextFunction } from 'express';
import { User } from '../models/userModel';
import { Cnh, Driver } from '../models/driverModel';

export async function registerDriver(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { userId, cnhNumber, picFront, picBack, expiredDate } = req.body;

    if (!userId || !cnhNumber) {
      res.status(400).json({ status: 'error', message: 'userId e cnhNumber são obrigatórios.' });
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

    await Cnh.create(cnhNumber, picFront, picBack, expiredDate);
    const driver = await Driver.create(userId, cnhNumber);

    res.status(201).json({ driver });
  } catch (error) {
    next(error);
  }
}
