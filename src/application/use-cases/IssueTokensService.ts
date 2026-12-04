import { randomUUID } from 'crypto';
import { Trainer } from '../../domain/entities/trainer';
import { ITokenProvider } from '../../domain/providers/ITokenProvider';
import { ITokenRepository } from '../../domain/repositories/ITokenRepository';
import { AuthTokensDTO } from '../dtos/AuthTokensDTO';

/**
 * Emite um par novo (access token JWT + refresh token opaco) e salva o
 * refresh token. Usado pelo login e pela renovação (rotação).
 */
export class IssueTokensService {
  constructor(
    private tokenProvider: ITokenProvider,
    private tokenRepository: ITokenRepository,
    private refreshTokenExpiresInDays: number,
  ) {}

  async execute(trainer: Trainer): Promise<AuthTokensDTO> {
    const token = this.tokenProvider.generateAccessToken(
      trainer.id,
      trainer.role,
    );

    const refreshToken = randomUUID();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + this.refreshTokenExpiresInDays);

    await this.tokenRepository.createRefreshToken(
      trainer.id,
      refreshToken,
      expiresAt,
    );

    return { token, refreshToken };
  }
}
