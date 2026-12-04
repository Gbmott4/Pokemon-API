import jwt, { SignOptions } from 'jsonwebtoken';
import { Role, ROLES } from '../../domain/entities/trainer';
import {
  AccessTokenPayload,
  ITokenProvider,
} from '../../domain/providers/ITokenProvider';
import { UnauthorizedError } from '../../domain/errors/unauthorized-error';
import { env } from '../config/env';

export class JwtTokenProvider implements ITokenProvider {
  generateAccessToken(trainerId: string, role: Role): string {
    return jwt.sign({ role }, env.JWT_SECRET, {
      subject: trainerId,
      expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
      algorithm: 'HS256',
    });
  }

  verifyAccessToken(token: string): AccessTokenPayload {
    let decoded: string | jwt.JwtPayload;

    try {
      decoded = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
    } catch {
      throw new UnauthorizedError('Token JWT inválido ou expirado.');
    }

    if (
      typeof decoded === 'string' ||
      typeof decoded.sub !== 'string' ||
      typeof decoded.exp !== 'number' ||
      !ROLES.includes(decoded.role)
    ) {
      throw new UnauthorizedError('Token JWT inválido ou expirado.');
    }

    return { sub: decoded.sub, role: decoded.role as Role, exp: decoded.exp };
  }
}
