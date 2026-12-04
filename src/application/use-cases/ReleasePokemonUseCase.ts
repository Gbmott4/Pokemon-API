import { ITrainerPokemonRepository } from '../../domain/repositories/ITrainerPokemonRepository';
import { NotFoundError } from '../../domain/errors/not-found-error';
import { ForbiddenError } from '../../domain/errors/forbidden-error';

interface ReleasePokemonDTO {
  captureId: string;
  trainerId: string;
}

/** Solta um Pokémon: só o dono autenticado pode soltar. */
export class ReleasePokemonUseCase {
  constructor(private trainerPokemonRepository: ITrainerPokemonRepository) {}

  async execute({ captureId, trainerId }: ReleasePokemonDTO): Promise<void> {
    const capture = await this.trainerPokemonRepository.findById(captureId);

    if (!capture) {
      throw new NotFoundError('Pokémon do treinador não encontrado.');
    }

    if (capture.trainerId !== trainerId) {
      throw new ForbiddenError('Você só pode soltar os seus próprios Pokémon.');
    }

    await this.trainerPokemonRepository.delete(captureId);
  }
}
