import { randomUUID } from 'crypto';
import { TrainerPokemon } from '../../../domain/entities/trainer-pokemon';
import {
  ITrainerPokemonRepository,
  UpdateTrainerPokemonData,
} from '../../../domain/repositories/ITrainerPokemonRepository';
import { NotFoundError } from '../../../domain/errors/not-found-error';
import { InMemoryPokemonRepository } from './InMemoryPokemonRepository';

/**
 * Versão em memória para testes. Recebe o repositório de espécies para
 * preencher `pokemon` e, opcionalmente, um mapa trainerId → nome.
 */
export class InMemoryTrainerPokemonRepository implements ITrainerPokemonRepository {
  public items: TrainerPokemon[] = [];

  constructor(
    private pokemonRepository: InMemoryPokemonRepository = new InMemoryPokemonRepository(),
    public trainerNames: Map<string, string> = new Map(),
  ) {}

  private async withRelations(item: TrainerPokemon): Promise<TrainerPokemon> {
    return new TrainerPokemon(
      item.id,
      item.trainerId,
      item.pokemonId,
      item.nickname,
      item.level,
      item.capturedAt,
      (await this.pokemonRepository.findById(item.pokemonId)) ?? undefined,
      this.trainerNames.get(item.trainerId),
    );
  }

  async create(trainerPokemon: TrainerPokemon): Promise<TrainerPokemon> {
    const created = new TrainerPokemon(
      randomUUID(),
      trainerPokemon.trainerId,
      trainerPokemon.pokemonId,
      trainerPokemon.nickname,
      trainerPokemon.level,
      new Date(),
    );

    this.items.push(created);

    return this.withRelations(created);
  }

  async findById(id: string): Promise<TrainerPokemon | null> {
    const item = this.items.find((tp) => tp.id === id);

    return item ? this.withRelations(item) : null;
  }

  async findAll(): Promise<TrainerPokemon[]> {
    return Promise.all(this.items.map((item) => this.withRelations(item)));
  }

  async findByTrainerId(trainerId: string): Promise<TrainerPokemon[]> {
    return Promise.all(
      this.items
        .filter((item) => item.trainerId === trainerId)
        .map((item) => this.withRelations(item)),
    );
  }

  async countByTrainerId(trainerId: string): Promise<number> {
    return this.items.filter((item) => item.trainerId === trainerId).length;
  }

  async update(
    id: string,
    data: UpdateTrainerPokemonData,
  ): Promise<TrainerPokemon> {
    const item = this.items.find((tp) => tp.id === id);

    if (!item) {
      throw new NotFoundError('Pokémon do treinador não encontrado.');
    }

    if (data.level !== undefined) item.level = data.level;
    if (data.nickname !== undefined) item.nickname = data.nickname;

    return this.withRelations(item);
  }

  async delete(id: string): Promise<void> {
    this.items = this.items.filter((item) => item.id !== id);
  }
}
