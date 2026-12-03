import { PokemonApiDTO } from '../../application/dtos/PokemonApiDTO';

export interface IPokeApiGateway {
  /** Busca uma espécie na PokéAPI pelo nome ou pelo id. */
  findByIdOrName(idOrName: string): Promise<PokemonApiDTO | null>;
}
