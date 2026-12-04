import { NextFunction, Request, Response } from 'express';
import { UnauthorizedError } from '../../../domain/errors/unauthorized-error';
import { ITokenProvider } from '../../../domain/providers/ITokenProvider';
import { ITokenRepository } from '../../../domain/repositories/ITokenRepository';
import { JwtTokenProvider } from '../../providers/JwtTokenProvider';
import { PrismaTokenRepository } from '../../database/prisma/PrismaTokenRepository';

/**
 * Exige `Authorization: Bearer <token>`.
 * 1. confere se o token não foi revogado (logout);
 * 2. confere assinatura e expiração;
 * 3. preenche req.user com { id, role }.
 */
export function makeEnsureAuthenticated(
  tokenProvider: ITokenProvider,
  tokenRepository: ITokenRepository,
) {
  return async (req: Request, _res: Response, next: NextFunction) => {
    const header = req.headers.authorization;

    if (!header) {
      throw new UnauthorizedError('Token JWT não fornecido.');
    }

    const [scheme, token] = header.split(' ');

    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedError(
        'Use o formato: Authorization: Bearer <token>.',
      );
    }

    if (await tokenRepository.isAccessTokenRevoked(token)) {
      throw new UnauthorizedError('Sessão encerrada. Faça login novamente.');
    }

    const payload = tokenProvider.verifyAccessToken(token);

    req.user = { id: payload.sub, role: payload.role };
    req.accessToken = { value: token, exp: payload.exp };

    return next();
  };
}

export const ensureAuthenticated = makeEnsureAuthenticated(
  new JwtTokenProvider(),
  new PrismaTokenRepository(),
);
