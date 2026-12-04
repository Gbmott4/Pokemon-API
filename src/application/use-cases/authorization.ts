import { ForbiddenError } from '../../domain/errors/forbidden-error';
import { RequesterDTO } from '../dtos/AuthTokensDTO';

/** Só o próprio treinador (ou um ADMIN) pode mexer nos dados dele. */
export function ensureSelfOrAdmin(
  requester: RequesterDTO,
  trainerId: string,
  message = 'Você só pode alterar o seu próprio perfil.',
): void {
  if (requester.id !== trainerId && requester.role !== 'ADMIN') {
    throw new ForbiddenError(message);
  }
}
