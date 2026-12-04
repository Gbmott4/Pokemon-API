import { UnauthorizedError } from '../../domain/errors/unauthorized-error';
import { ITrainerRepository } from '../../domain/repositories/ITrainerRepository';
import { ITokenRepository } from '../../domain/repositories/ITokenRepository';
import { AuthTokensDTO } from '../dtos/AuthTokensDTO';
import { IssueTokensService } from './IssueTokensService';

/**
 * Renova a sessão com rotação: o refresh token usado é queimado e um par
 * novo é emitido. Um refresh token já usado deixa de existir no banco e
 * passa a ser recusado.
 */
export class RefreshTokenUseCase {
  constructor(
    private tokenRepository: ITokenRepository,
    private trainerRepository: ITrainerRepository,
    private issueTokens: IssueTokensService,
  ) {}

  async execute(refreshToken: string): Promise<AuthTokensDTO> {
    const stored = await this.tokenRepository.findRefreshToken(refreshToken);

    if (!stored) {
      throw new UnauthorizedError('Refresh token inválido.');
    }

    if (new Date() > stored.expiresAt) {
      await this.tokenRepository.deleteRefreshTokensByTrainerId(
        stored.trainerId,
      );
      throw new UnauthorizedError(
        'Refresh token expirado. Faça login novamente.',
      );
    }

    const trainer = await this.trainerRepository.findById(stored.trainerId);

    if (!trainer) {
      throw new UnauthorizedError('Refresh token inválido.');
    }

    // createRefreshToken apaga o anterior: é aqui que acontece a rotação
    return this.issueTokens.execute(trainer);
  }
}
