import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/userModel';

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      res.status(400).json({ status: 'error', message: 'E-mail e senha são obrigatórios.' });
      return;
    }

    const user = await User.findByEmail(email);

    if (!user) {
      res.status(401).json({ status: 'error', message: 'E-mail ou senha incorretos.' });
      return;
    }

    if (!user.senha) {
      res.status(400).json({ status: 'error', message: 'Senha não cadastrada para este usuário.' });
      return;
    }

    const passwordMatched = await bcrypt.compare(senha, user.senha);

    if (!passwordMatched) {
      res.status(401).json({ status: 'error', message: 'E-mail ou senha incorretos.' });
      return;
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET environment variable is missing.');
    }

    const token = jwt.sign(
      { sub: user.id, email: user.email },
      secret,
      { expiresIn: '1d' }
    );

    res.status(200).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        cpf: user.cpf,
        username: user.username,
      },
    });
  } catch (error) {
    next(error);
  }
}
