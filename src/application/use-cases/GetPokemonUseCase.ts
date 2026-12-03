import { Pokemon } from '../../domain/entities/pokemon';
import { IPokemonRepository } from '../../domain/repositories/IPokemonRepository';
import { IPokeApiGateway } from '../../domain/gateways/IPokeApiGateway';
import { NotFoundError } from '../../domain/errors/not-found-error';
import { BadRequestError } from '../../domain/errors/bad-request-error';

/**
 * Busca uma espécie pelo id ou pelo nome.
 * Procura primeiro no cache local e, se não achar, consulta a PokéAPI.
 * O resultado da PokéAPI NÃO é salvo: só espécies capturadas ficam no banco.
 */
export class GetPokemonUseCase {
  constructor(
    private pokemonRepository: IPokemonRepository,
    private pokeApiGateway: IPokeApiGateway,
  ) {}

  async execute(idOrName: string): Promise<Pokemon> {
    const normalized = idOrName.trim().toLowerCase();

    if (!normalized) {
      throw new BadRequestError('Informe o id ou o nome do Pokémon.');
    }

    const cached = /^\d+$/.test(normalized)
      ? await this.pokemonRepository.findById(Number(normalized))
      : await this.pokemonRepository.findByName(normalized);

    if (cached) {
      return cached;
    }

    const fromApi = await this.pokeApiGateway.findByIdOrName(normalized);

    if (!fromApi) {
      throw new NotFoundError('Pokémon não encontrado na PokéAPI.');
    }

    return new Pokemon(
      fromApi.id,
      fromApi.name,
      fromApi.types,
      fromApi.sprite,
      fromApi.hp,
      fromApi.attack,
      fromApi.defense,
    );
  }
}
