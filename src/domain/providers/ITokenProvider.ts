import { Role } from '../entities/trainer';

export interface AccessTokenPayload {
  /** Id do treinador */
  sub: string;
  role: Role;
  /** Expiração em segundos desde 1970 (claim `exp` do JWT) */
  exp: number;
}

/** Contrato para gerar e validar access tokens (JWT). */
export interface ITokenProvider {
  generateAccessToken(trainerId: string, role: Role): string;
  /** Lança erro se o token for inválido ou estiver expirado. */
  verifyAccessToken(token: string): AccessTokenPayload;
}
