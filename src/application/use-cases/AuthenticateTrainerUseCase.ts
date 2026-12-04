import { UnauthorizedError } from '../../domain/errors/unauthorized-error';
import { ITrainerRepository } from '../../domain/repositories/ITrainerRepository';
import { IHashProvider } from '../../domain/providers/IHashProvider';
import { AuthResultDTO } from '../dtos/AuthTokensDTO';
import { IssueTokensService } from './IssueTokensService';

export interface AuthenticateTrainerDTO {
  email: string;
  password: string;
}

// Mesma mensagem para e-mail inexistente e senha errada: não revela
// quais e-mails estão cadastrados (user enumeration).
const INVALID_CREDENTIALS = 'E-mail ou senha inválidos.';

export class AuthenticateTrainerUseCase {
  constructor(
    private trainerRepository: ITrainerRepository,
    private hashProvider: IHashProvider,
    private issueTokens: IssueTokensService,
  ) {}

  async execute({
    email,
    password,
  }: AuthenticateTrainerDTO): Promise<AuthResultDTO> {
    const trainer = await this.trainerRepository.findByEmail(email);

    if (!trainer) {
      throw new UnauthorizedError(INVALID_CREDENTIALS);
    }

    const passwordMatches = await this.hashProvider.compareHash(
      password,
      trainer.passwordHash,
    );

    if (!passwordMatches) {
      throw new UnauthorizedError(INVALID_CREDENTIALS);
    }

    const tokens = await this.issueTokens.execute(trainer);

    return { trainer, ...tokens };
  }
}
