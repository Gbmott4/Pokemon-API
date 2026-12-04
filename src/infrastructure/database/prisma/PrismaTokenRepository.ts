import {
  ITokenRepository,
  RefreshTokenData,
} from '../../../domain/repositories/ITokenRepository';
import { prisma } from './client';

/**
 * Refresh tokens ficam no PostgreSQL.
 * A blacklist de access tokens revogados fica em memória (Map token → expiração),
 * compartilhada por todas as instâncias desta classe. Em produção com várias
 * réplicas da API, o lugar dela seria um Redis.
 */
export class PrismaTokenRepository implements ITokenRepository {
  private static readonly blacklist = new Map<string, number>();

  async createRefreshToken(
    trainerId: string,
    token: string,
    expiresAt: Date,
  ): Promise<RefreshTokenData> {
    // Uma sessão ativa por treinador: apaga as anteriores (rotação)
    await this.deleteRefreshTokensByTrainerId(trainerId);

    const row = await prisma.refresh_tokens.create({
      data: { trainer_id: trainerId, token, expires_at: expiresAt },
    });

    return {
      id: row.id,
      token: row.token,
      trainerId: row.trainer_id,
      expiresAt: row.expires_at,
    };
  }

  async findRefreshToken(token: string): Promise<RefreshTokenData | null> {
    const row = await prisma.refresh_tokens.findUnique({ where: { token } });

    if (!row) {
      return null;
    }

    return {
      id: row.id,
      token: row.token,
      trainerId: row.trainer_id,
      expiresAt: row.expires_at,
    };
  }

  async deleteRefreshTokensByTrainerId(trainerId: string): Promise<void> {
    await prisma.refresh_tokens.deleteMany({
      where: { trainer_id: trainerId },
    });
  }

  async revokeAccessToken(token: string, ttlInSeconds: number): Promise<void> {
    if (ttlInSeconds <= 0) {
      return;
    }

    PrismaTokenRepository.blacklist.set(
      token,
      Date.now() + ttlInSeconds * 1000,
    );
  }

  async isAccessTokenRevoked(token: string): Promise<boolean> {
    const expiresAt = PrismaTokenRepository.blacklist.get(token);

    if (expiresAt === undefined) {
      return false;
    }

    // Já expirou sozinho: limpa da memória
    if (Date.now() > expiresAt) {
      PrismaTokenRepository.blacklist.delete(token);
      return false;
    }

    return true;
  }
}
