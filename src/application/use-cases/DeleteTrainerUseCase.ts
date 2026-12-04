import { ITrainerRepository } from '../../domain/repositories/ITrainerRepository';
import { NotFoundError } from '../../domain/errors/not-found-error';
import { RequesterDTO } from '../dtos/AuthTokensDTO';
import { ensureSelfOrAdmin } from './authorization';

export class DeleteTrainerUseCase {
  constructor(private trainerRepository: ITrainerRepository) {}

  async execute(id: string, requester: RequesterDTO): Promise<void> {
    ensureSelfOrAdmin(
      requester,
      id,
      'Você só pode excluir o seu próprio perfil.',
    );

    const trainer = await this.trainerRepository.findById(id);

    if (!trainer) {
      throw new NotFoundError('Treinador não encontrado.');
    }

    await this.trainerRepository.delete(id);
  }
}
