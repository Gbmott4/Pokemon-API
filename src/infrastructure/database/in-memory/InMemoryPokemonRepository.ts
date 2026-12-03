import { Pokemon } from '../../../domain/entities/pokemon';
import { IPokemonRepository } from '../../../domain/repositories/IPokemonRepository';

export class InMemoryPokemonRepository implements IPokemonRepository {
  public items: Pokemon[] = [];

  async findById(id: number): Promise<Pokemon | null> {
    return this.items.find((pokemon) => pokemon.id === id) ?? null;
  }

  async findByName(name: string): Promise<Pokemon | null> {
    const normalized = name.toLowerCase();

    return this.items.find((pokemon) => pokemon.name === normalized) ?? null;
  }

  async save(pokemon: Pokemon): Promise<void> {
    const index = this.items.findIndex((item) => item.id === pokemon.id);

    if (index >= 0) {
      this.items[index] = pokemon;
    } else {
      this.items.push(pokemon);
    }
  }
}
