import { Router } from 'express';
import { SupabaseUserRepository } from '../../infrastructure/database/supabase/repositories/SupabaseUserRepository';
import { BcryptHashProvider } from '../../infrastructure/providers/BcryptHashProvider';
import { JwtTokenProvider } from '../../infrastructure/providers/JwtTokenProvider';
import { LoginUseCase } from '../../application/useCases/LoginUseCase';
import { LoginController } from '../controllers/LoginController';

const authRouter = Router();

// Dependency Injection manual wiring
const userRepository = new SupabaseUserRepository();
const hashProvider = new BcryptHashProvider();
const tokenProvider = new JwtTokenProvider();

const loginUseCase = new LoginUseCase(
  userRepository,
  hashProvider,
  tokenProvider
);

const loginController = new LoginController(loginUseCase);

authRouter.post('/login', loginController.handle);

export { authRouter };
