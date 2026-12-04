import { randomUUID } from 'crypto';
import {
  ITokenRepository,
  RefreshTokenData,
} from '../../../domain/repositories/ITokenRepository';

export class InMemoryTokenRepository implements ITokenRepository {
  public refreshTokens: RefreshTokenData[] = [];
  public revoked = new Map<string, number>();

  async createRefreshToken(
    trainerId: string,
    token: string,
    expiresAt: Date,
  ): Promise<RefreshTokenData> {
    await this.deleteRefreshTokensByTrainerId(trainerId);

    const data = { id: randomUUID(), token, trainerId, expiresAt };
    this.refreshTokens.push(data);

    return data;
  }

  async findRefreshToken(token: string): Promise<RefreshTokenData | null> {
    return this.refreshTokens.find((item) => item.token === token) ?? null;
  }

  async deleteRefreshTokensByTrainerId(trainerId: string): Promise<void> {
    this.refreshTokens = this.refreshTokens.filter(
      (item) => item.trainerId !== trainerId,
    );
  }

  async revokeAccessToken(token: string, ttlInSeconds: number): Promise<void> {
    if (ttlInSeconds > 0) {
      this.revoked.set(token, Date.now() + ttlInSeconds * 1000);
    }
  }

  async isAccessTokenRevoked(token: string): Promise<boolean> {
    const expiresAt = this.revoked.get(token);

    return expiresAt !== undefined && Date.now() <= expiresAt;
  }
}
