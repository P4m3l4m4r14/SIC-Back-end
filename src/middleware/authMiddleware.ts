import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface CustomRequest extends Request {
  userId?: string;
}

type AuthPayload = {
  id?: string;
  sub?: string;
  email?: string;
};

export const authenticateToken = (req: CustomRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({ status: 'error', message: 'Acesso negado. Token nao fornecido.' });
    return;
  }

  try {
    const JWT_SECRET = process.env.JWT_SECRET || 'default_secret';
    const decoded = jwt.verify(token, JWT_SECRET) as AuthPayload;
    const userId = decoded.id || decoded.sub;

    if (!userId) {
      res.status(403).json({ status: 'error', message: 'Token invalido.' });
      return;
    }

    req.userId = userId;
    next();
  } catch (error) {
    res.status(403).json({ status: 'error', message: 'Token invalido ou expirado.' });
    return;
  }
};