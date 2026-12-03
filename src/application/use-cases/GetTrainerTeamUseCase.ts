import { NotFoundError } from '../../domain/errors/not-found-error';
import { TrainerPokemon } from '../../domain/entities/trainer-pokemon';
import { ITrainerRepository } from '../../domain/repositories/ITrainerRepository';
import { ITrainerPokemonRepository } from '../../domain/repositories/ITrainerPokemonRepository';

export class GetTrainerTeamUseCase {
  constructor(
    private trainerRepository: ITrainerRepository,
    private trainerPokemonRepository: ITrainerPokemonRepository,
  ) {}

  async execute(trainerId: string): Promise<TrainerPokemon[]> {
    const trainer = await this.trainerRepository.findById(trainerId);

    if (!trainer) {
      throw new NotFoundError('Treinador não encontrado.');
    }

    return this.trainerPokemonRepository.findByTrainerId(trainerId);
  }
}
