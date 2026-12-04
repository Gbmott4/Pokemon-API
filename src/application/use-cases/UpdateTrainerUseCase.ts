import { Trainer } from '../../domain/entities/trainer';
import { ITrainerRepository } from '../../domain/repositories/ITrainerRepository';
import { NotFoundError } from '../../domain/errors/not-found-error';
import { RequesterDTO } from '../dtos/AuthTokensDTO';
import { ensureSelfOrAdmin } from './authorization';

interface UpdateTrainerDTO {
  id: string;
  name: string;
  email: string;
  city: string;
  requester: RequesterDTO;
}

export class UpdateTrainerUseCase {
  constructor(private trainerRepository: ITrainerRepository) {}

  async execute(data: UpdateTrainerDTO): Promise<Trainer> {
    ensureSelfOrAdmin(data.requester, data.id);

    const existing = await this.trainerRepository.findById(data.id);

    if (!existing) {
      throw new NotFoundError('Treinador não encontrado.');
    }

    existing.name = data.name;
    existing.email = data.email.trim().toLowerCase();
    existing.city = data.city;

    return this.trainerRepository.update(existing);
  }
}
