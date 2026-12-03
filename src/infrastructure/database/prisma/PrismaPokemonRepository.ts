import { Pokemon } from '../../../domain/entities/pokemon';
import { IPokemonRepository } from '../../../domain/repositories/IPokemonRepository';
import { prisma } from './client';

type PokemonRow = {
  id: number;
  name: string;
  types: string[];
  sprite: string | null;
  hp: number;
  attack: number;
  defense: number;
};

export function toPokemon(row: PokemonRow): Pokemon {
  return new Pokemon(
    row.id,
    row.name,
    row.types,
    row.sprite,
    row.hp,
    row.attack,
    row.defense,
  );
}

export class PrismaPokemonRepository implements IPokemonRepository {
  async findById(id: number): Promise<Pokemon | null> {
    const row = await prisma.pokemons.findUnique({ where: { id } });

    return row ? toPokemon(row) : null;
  }

  async findByName(name: string): Promise<Pokemon | null> {
    const row = await prisma.pokemons.findUnique({
      where: { name: name.toLowerCase() },
    });

    return row ? toPokemon(row) : null;
  }

  async save(pokemon: Pokemon): Promise<void> {
    const data = {
      name: pokemon.name,
      types: pokemon.types,
      sprite: pokemon.sprite,
      hp: pokemon.hp,
      attack: pokemon.attack,
      defense: pokemon.defense,
    };

    await prisma.pokemons.upsert({
      where: { id: pokemon.id },
      create: { id: pokemon.id, ...data },
      update: data,
    });
  }
}
