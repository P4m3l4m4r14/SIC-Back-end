import jwt from 'jsonwebtoken';
import { ITokenProvider } from '../../application/providers/ITokenProvider';

export class JwtTokenProvider implements ITokenProvider {
  public generateToken(payload: object): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET environment variable is missing.');
    }

    return jwt.sign(payload, secret, {
      expiresIn: '1d',
    });
  }
}
