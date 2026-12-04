import { NextFunction, Request, Response } from 'express';
import { Role } from '../../../domain/entities/trainer';
import { UnauthorizedError } from '../../../domain/errors/unauthorized-error';
import { ForbiddenError } from '../../../domain/errors/forbidden-error';

/** RBAC na borda: use sempre DEPOIS do ensureAuthenticated. */
export function ensureRole(roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new UnauthorizedError('Usuário não autenticado.');
    }

    if (!roles.includes(req.user.role)) {
      throw new ForbiddenError('Acesso não autorizado para este recurso.');
    }

    return next();
  };
}
