import { GetPokemonUseCase } from '../../application/use-cases/GetPokemonUseCase';
import { PrismaPokemonRepository } from '../../infrastructure/database/prisma/PrismaPokemonRepository';
import { PokeApiGateway } from '../../infrastructure/providers/PokeApiGateway';
import { PokemonController } from '../../infrastructure/http/controllers/PokemonController';

export function makePokemonController() {
  const pokemonRepository = new PrismaPokemonRepository();
  const pokeApiGateway = new PokeApiGateway();

  const getPokemonUseCase = new GetPokemonUseCase(
    pokemonRepository,
    pokeApiGateway,
  );

  return new PokemonController(getPokemonUseCase);
}
