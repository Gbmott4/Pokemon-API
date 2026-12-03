import { TrainerPokemon } from '../../domain/entities/trainer-pokemon';
import { ITrainerPokemonRepository } from '../../domain/repositories/ITrainerPokemonRepository';

export class ListTrainerPokemonsUseCase {
  constructor(private trainerPokemonRepository: ITrainerPokemonRepository) {}

  async execute(): Promise<TrainerPokemon[]> {
    return this.trainerPokemonRepository.findAll();
  }
}
