import { Pokemon } from '../entities/pokemon';

/** Cache local das espécies vindas da PokéAPI. */
export interface IPokemonRepository {
  findById(id: number): Promise<Pokemon | null>;
  findByName(name: string): Promise<Pokemon | null>;
  /** Cria a espécie se ainda não existir (ou atualiza se já existir). */
  save(pokemon: Pokemon): Promise<void>;
}
