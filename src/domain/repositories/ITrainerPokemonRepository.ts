import { TrainerPokemon } from '../entities/trainer-pokemon';

export interface UpdateTrainerPokemonData {
  level?: number;
  nickname?: string | null;
}

export interface ITrainerPokemonRepository {
  create(trainerPokemon: TrainerPokemon): Promise<TrainerPokemon>;
  findById(id: string): Promise<TrainerPokemon | null>;
  /** Todos os Pokémon capturados, com a espécie e o nome do treinador. */
  findAll(): Promise<TrainerPokemon[]>;
  findByTrainerId(trainerId: string): Promise<TrainerPokemon[]>;
  countByTrainerId(trainerId: string): Promise<number>;
  update(id: string, data: UpdateTrainerPokemonData): Promise<TrainerPokemon>;
  delete(id: string): Promise<void>;
}
