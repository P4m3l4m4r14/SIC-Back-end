import { ILoginRequestDTO, ILoginResponseDTO } from '../dtos/ILoginDTO';
import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { IHashProvider } from '../providers/IHashProvider';
import { ITokenProvider } from '../providers/ITokenProvider';
import { AppError } from '../../shared/errors/AppError';

export class LoginUseCase {
  constructor(
    private userRepository: IUserRepository,
    private hashProvider: IHashProvider,
    private tokenProvider: ITokenProvider
  ) {}

  public async execute({ email, senha }: ILoginRequestDTO): Promise<ILoginResponseDTO> {
    if (!email || !senha) {
      throw new AppError('E-mail e senha são obrigatórios.', 400);
    }

    const user = await this.userRepository.findByEmail(email);

    if (!user) {
      // Security best practice: keep the error message ambiguous
      throw new AppError('E-mail ou senha incorretos.', 401);
    }

    if (!user.senha) {
      throw new AppError('Senha não cadastrada para este usuário.', 400);
    }

    const passwordMatched = await this.hashProvider.compareHash(senha, user.senha);

    if (!passwordMatched) {
      throw new AppError('E-mail ou senha incorretos.', 401);
    }

    const token = this.tokenProvider.generateToken({ sub: user.id, email: user.email });

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        cpf: user.cpf,
        username: user.username,
      },
    };
  }
}
