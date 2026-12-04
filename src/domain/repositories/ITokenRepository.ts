export interface RefreshTokenData {
  id: string;
  token: string;
  trainerId: string;
  expiresAt: Date;
}

export interface ITokenRepository {
  // Refresh tokens (persistidos)
  createRefreshToken(
    trainerId: string,
    token: string,
    expiresAt: Date,
  ): Promise<RefreshTokenData>;
  findRefreshToken(token: string): Promise<RefreshTokenData | null>;
  deleteRefreshTokensByTrainerId(trainerId: string): Promise<void>;

  // Blacklist de access tokens revogados (logout)
  revokeAccessToken(token: string, ttlInSeconds: number): Promise<void>;
  isAccessTokenRevoked(token: string): Promise<boolean>;
}
