import { PokemonApiDTO } from '../../src/application/dtos/PokemonApiDTO';
import { IPokeApiGateway } from '../../src/domain/gateways/IPokeApiGateway';

export const PIKACHU: PokemonApiDTO = {
  id: 25,
  name: 'pikachu',
  sprite: 'https://example.com/25.png',
  types: ['electric'],
  hp: 35,
  attack: 55,
  defense: 40,
};

export const CHARMANDER: PokemonApiDTO = {
  id: 4,
  name: 'charmander',
  sprite: 'https://example.com/4.png',
  types: ['fire'],
  hp: 39,
  attack: 52,
  defense: 43,
};

/** Stub da PokéAPI: responde só os Pokémon conhecidos e conta as chamadas. */
export class FakePokeApiGateway implements IPokeApiGateway {
  public calls: string[] = [];

  constructor(private known: PokemonApiDTO[] = [PIKACHU, CHARMANDER]) {}

  async findByIdOrName(idOrName: string): Promise<PokemonApiDTO | null> {
    this.calls.push(idOrName);
    const q = idOrName.toLowerCase();

    return this.known.find((p) => p.name === q || String(p.id) === q) ?? null;
  }
}
