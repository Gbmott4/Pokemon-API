import { ITokenRepository } from '../../domain/repositories/ITokenRepository';

export interface LogoutDTO {
  trainerId: string;
  accessToken: string;
  /** Claim `exp` do access token (segundos desde 1970) */
  accessTokenExp: number;
}

/**
 * Encerra a sessão: o access token atual vai para a blacklist pelo tempo
 * que ainda lhe resta, e os refresh tokens do treinador são apagados.
 */
export class LogoutUseCase {
  constructor(private tokenRepository: ITokenRepository) {}

  async execute({
    trainerId,
    accessToken,
    accessTokenExp,
  }: LogoutDTO): Promise<void> {
    const ttlInSeconds = Math.ceil(accessTokenExp - Date.now() / 1000);

    await this.tokenRepository.revokeAccessToken(accessToken, ttlInSeconds);
    await this.tokenRepository.deleteRefreshTokensByTrainerId(trainerId);
  }
}
