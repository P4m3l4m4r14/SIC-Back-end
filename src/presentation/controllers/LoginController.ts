import { Request, Response, NextFunction } from 'express';
import { LoginUseCase } from '../../application/useCases/LoginUseCase';

export class LoginController {
  constructor(private loginUseCase: LoginUseCase) {}

  public handle = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { email, senha } = req.body;
      const result = await this.loginUseCase.execute({ email, senha });
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };
}
