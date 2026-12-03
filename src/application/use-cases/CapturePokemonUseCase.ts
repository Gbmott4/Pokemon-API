import { NotFoundError } from '../../domain/errors/not-found-error';
import { ConflictError } from '../../domain/errors/conflict-error';
import { BadRequestError } from '../../domain/errors/bad-request-error';
import { Pokemon } from '../../domain/entities/pokemon';
import {
  MAX_TEAM_SIZE,
  MIN_LEVEL,
  TrainerPokemon,
} from '../../domain/entities/trainer-pokemon';
import { ITrainerRepository } from '../../domain/repositories/ITrainerRepository';
import { IPokemonRepository } from '../../domain/repositories/IPokemonRepository';
import { ITrainerPokemonRepository } from '../../domain/repositories/ITrainerPokemonRepository';
import { IPokeApiGateway } from '../../domain/gateways/IPokeApiGateway';

export interface CapturePokemonDTO {
  trainerId: string;
  pokemonName: string;
  level?: number;
  nickname?: string | null;
}

export class CapturePokemonUseCase {
  constructor(
    private trainerRepository: ITrainerRepository,
    private pokemonRepository: IPokemonRepository,
    private trainerPokemonRepository: ITrainerPokemonRepository,
    private pokeApiGateway: IPokeApiGateway,
  ) {}

  async execute(data: CapturePokemonDTO): Promise<TrainerPokemon> {
    const trainer = await this.trainerRepository.findById(data.trainerId);

    if (!trainer) {
      throw new NotFoundError('Treinador não encontrado.');
    }

    const pokemonName = data.pokemonName.trim().toLowerCase();

    if (!pokemonName) {
      throw new BadRequestError('O nome do Pokémon é obrigatório.');
    }

    const teamSize = await this.trainerPokemonRepository.countByTrainerId(
      data.trainerId,
    );

    if (teamSize >= MAX_TEAM_SIZE) {
      throw new ConflictError(
        `O treinador já possui ${MAX_TEAM_SIZE} Pokémon na equipe.`,
      );
    }

    const pokemon = await this.findOrCacheSpecies(pokemonName);

    const nickname = data.nickname?.trim() || null;

    return this.trainerPokemonRepository.create(
      new TrainerPokemon(
        '',
        data.trainerId,
        pokemon.id,
        nickname,
        data.level ?? MIN_LEVEL,
      ),
    );
  }

  /** Usa a espécie do cache local; se não existir, busca na PokéAPI e salva. */
  private async findOrCacheSpecies(pokemonName: string): Promise<Pokemon> {
    const cached = /^\d+$/.test(pokemonName)
      ? await this.pokemonRepository.findById(Number(pokemonName))
      : await this.pokemonRepository.findByName(pokemonName);

    if (cached) {
      return cached;
    }

    const fromApi = await this.pokeApiGateway.findByIdOrName(pokemonName);

    if (!fromApi) {
      throw new NotFoundError('Pokémon não encontrado na PokéAPI.');
    }

    const pokemon = new Pokemon(
      fromApi.id,
      fromApi.name,
      fromApi.types,
      fromApi.sprite,
      fromApi.hp,
      fromApi.attack,
      fromApi.defense,
    );

    await this.pokemonRepository.save(pokemon);

    return pokemon;
  }
}
