import { TrainerPokemon } from '../../../domain/entities/trainer-pokemon';
import {
  ITrainerPokemonRepository,
  UpdateTrainerPokemonData,
} from '../../../domain/repositories/ITrainerPokemonRepository';
import { Prisma } from '@prisma/client';
import { prisma } from './client';
import { toPokemon } from './PrismaPokemonRepository';

// Sempre traz a espécie e o nome do treinador junto.
const include = {
  pokemons: true,
  trainers: { select: { name: true } },
} satisfies Prisma.trainer_pokemonsInclude;

type TrainerPokemonRow = Prisma.trainer_pokemonsGetPayload<{
  include: typeof include;
}>;

function toTrainerPokemon(row: TrainerPokemonRow): TrainerPokemon {
  return new TrainerPokemon(
    row.id,
    row.trainer_id,
    row.pokemon_id,
    row.nickname,
    row.level,
    row.captured_at ?? undefined,
    toPokemon(row.pokemons),
    row.trainers.name,
  );
}

export class PrismaTrainerPokemonRepository implements ITrainerPokemonRepository {
  async create(trainerPokemon: TrainerPokemon): Promise<TrainerPokemon> {
    const row = await prisma.trainer_pokemons.create({
      data: {
        trainer_id: trainerPokemon.trainerId,
        pokemon_id: trainerPokemon.pokemonId,
        nickname: trainerPokemon.nickname,
        level: trainerPokemon.level,
      },
      include,
    });

    return toTrainerPokemon(row);
  }

  async findById(id: string): Promise<TrainerPokemon | null> {
    const row = await prisma.trainer_pokemons.findUnique({
      where: { id },
      include,
    });

    return row ? toTrainerPokemon(row) : null;
  }

  async findAll(): Promise<TrainerPokemon[]> {
    const rows = await prisma.trainer_pokemons.findMany({
      include,
      orderBy: { captured_at: 'asc' },
    });

    return rows.map(toTrainerPokemon);
  }

  async findByTrainerId(trainerId: string): Promise<TrainerPokemon[]> {
    const rows = await prisma.trainer_pokemons.findMany({
      where: { trainer_id: trainerId },
      include,
      orderBy: { captured_at: 'asc' },
    });

    return rows.map(toTrainerPokemon);
  }

  async countByTrainerId(trainerId: string): Promise<number> {
    return prisma.trainer_pokemons.count({
      where: { trainer_id: trainerId },
    });
  }

  async update(
    id: string,
    data: UpdateTrainerPokemonData,
  ): Promise<TrainerPokemon> {
    const row = await prisma.trainer_pokemons.update({
      where: { id },
      data: {
        level: data.level,
        nickname: data.nickname,
      },
      include,
    });

    return toTrainerPokemon(row);
  }

  async delete(id: string): Promise<void> {
    await prisma.trainer_pokemons.delete({ where: { id } });
  }
}
