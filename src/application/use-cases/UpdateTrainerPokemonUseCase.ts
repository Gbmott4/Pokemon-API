import { TrainerPokemon } from '../../domain/entities/trainer-pokemon';
import { NotFoundError } from '../../domain/errors/not-found-error';
import { BadRequestError } from '../../domain/errors/bad-request-error';
import {
  ITrainerPokemonRepository,
  UpdateTrainerPokemonData,
} from '../../domain/repositories/ITrainerPokemonRepository';

export interface UpdateTrainerPokemonDTO extends UpdateTrainerPokemonData {
  id: string;
}

/** Altera o nível e/ou o apelido de um Pokémon do treinador. */
export class UpdateTrainerPokemonUseCase {
  constructor(private trainerPokemonRepository: ITrainerPokemonRepository) {}

  async execute({
    id,
    level,
    nickname,
  }: UpdateTrainerPokemonDTO): Promise<TrainerPokemon> {
    if (level === undefined && nickname === undefined) {
      throw new BadRequestError(
        'Informe pelo menos um campo para atualizar (level ou nickname).',
      );
    }

    const trainerPokemon = await this.trainerPokemonRepository.findById(id);

    if (!trainerPokemon) {
      throw new NotFoundError('Pokémon do treinador não encontrado.');
    }

    return this.trainerPokemonRepository.update(id, {
      level,
      nickname: nickname === undefined ? undefined : nickname?.trim() || null,
    });
  }
}
