import { Role, Trainer } from '../../domain/entities/trainer';
import { ITrainerRepository } from '../../domain/repositories/ITrainerRepository';
import { NotFoundError } from '../../domain/errors/not-found-error';
import { ForbiddenError } from '../../domain/errors/forbidden-error';
import { RequesterDTO } from '../dtos/AuthTokensDTO';

interface UpdateTrainerRoleDTO {
  id: string;
  role: Role;
  requester: RequesterDTO;
}

/**
 * Troca o papel de um treinador. A rota já exige GYM_LEADER ou ADMIN;
 * aqui ficam as regras finas (menor privilégio):
 * - só ADMIN concede ou retira o papel ADMIN;
 * - ninguém altera o próprio papel.
 */
export class UpdateTrainerRoleUseCase {
  constructor(private trainerRepository: ITrainerRepository) {}

  async execute({
    id,
    role,
    requester,
  }: UpdateTrainerRoleDTO): Promise<Trainer> {
    if (requester.id === id) {
      throw new ForbiddenError('Você não pode alterar o seu próprio papel.');
    }

    const trainer = await this.trainerRepository.findById(id);

    if (!trainer) {
      throw new NotFoundError('Treinador não encontrado.');
    }

    const touchesAdmin = role === 'ADMIN' || trainer.role === 'ADMIN';

    if (touchesAdmin && requester.role !== 'ADMIN') {
      throw new ForbiddenError(
        'Só um ADMIN pode conceder ou retirar o papel ADMIN.',
      );
    }

    return this.trainerRepository.updateRole(id, role);
  }
}
