import { Request } from 'express';
import { UnauthorizedError } from '../../../domain/errors/unauthorized-error';

/** Lê o usuário que o ensureAuthenticated colocou na requisição. */
export function getAuthenticatedUser(req: Request) {
  if (!req.user) {
    throw new UnauthorizedError('Usuário não autenticado.');
  }

  return req.user;
}
