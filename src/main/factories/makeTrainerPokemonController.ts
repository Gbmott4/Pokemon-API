import { CapturePokemonUseCase } from '../../application/use-cases/CapturePokemonUseCase';
import { GetTrainerTeamUseCase } from '../../application/use-cases/GetTrainerTeamUseCase';
import { ListTrainerPokemonsUseCase } from '../../application/use-cases/ListTrainerPokemonsUseCase';
import { UpdateTrainerPokemonUseCase } from '../../application/use-cases/UpdateTrainerPokemonUseCase';
import { ReleasePokemonUseCase } from '../../application/use-cases/ReleasePokemonUseCase';
import { PrismaTrainerRepository } from '../../infrastructure/database/prisma/PrismaTrainerRepository';
import { PrismaPokemonRepository } from '../../infrastructure/database/prisma/PrismaPokemonRepository';
import { PrismaTrainerPokemonRepository } from '../../infrastructure/database/prisma/PrismaTrainerPokemonRepository';
import { PokeApiGateway } from '../../infrastructure/providers/PokeApiGateway';
import { TrainerPokemonController } from '../../infrastructure/http/controllers/TrainerPokemonController';

export function makeTrainerPokemonController() {
  const trainerRepository = new PrismaTrainerRepository();
  const pokemonRepository = new PrismaPokemonRepository();
  const trainerPokemonRepository = new PrismaTrainerPokemonRepository();
  const pokeApiGateway = new PokeApiGateway();

  return new TrainerPokemonController(
    new CapturePokemonUseCase(
      trainerRepository,
      pokemonRepository,
      trainerPokemonRepository,
      pokeApiGateway,
    ),
    new GetTrainerTeamUseCase(trainerRepository, trainerPokemonRepository),
    new ListTrainerPokemonsUseCase(trainerPokemonRepository),
    new UpdateTrainerPokemonUseCase(trainerPokemonRepository),
    new ReleasePokemonUseCase(trainerPokemonRepository),
  );
}
