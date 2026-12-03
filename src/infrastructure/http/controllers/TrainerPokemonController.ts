import { Request, Response } from 'express';
import { CapturePokemonUseCase } from '../../../application/use-cases/CapturePokemonUseCase';
import { GetTrainerTeamUseCase } from '../../../application/use-cases/GetTrainerTeamUseCase';
import { ListTrainerPokemonsUseCase } from '../../../application/use-cases/ListTrainerPokemonsUseCase';
import { UpdateTrainerPokemonUseCase } from '../../../application/use-cases/UpdateTrainerPokemonUseCase';
import {
  CapturePokemonInput,
  UpdateTrainerPokemonInput,
} from '../schemas/pokemon-schemas';
import { presentTrainerPokemon } from '../presenters/pokemon-presenter';

export class TrainerPokemonController {
  constructor(
    private capturePokemonUseCase: CapturePokemonUseCase,
    private getTrainerTeamUseCase: GetTrainerTeamUseCase,
    private listTrainerPokemonsUseCase: ListTrainerPokemonsUseCase,
    private updateTrainerPokemonUseCase: UpdateTrainerPokemonUseCase,
  ) {}

  async capture(req: Request, res: Response) {
    const trainerId = String(req.params.trainerId);
    const { pokemonName, level, nickname } =
      req.body as CapturePokemonInput['body'];

    const captured = await this.capturePokemonUseCase.execute({
      trainerId,
      pokemonName,
      level,
      nickname,
    });

    return res.status(201).json({
      message: 'Pokémon capturado com sucesso!',
      data: presentTrainerPokemon(captured),
    });
  }

  async team(req: Request, res: Response) {
    const trainerId = String(req.params.trainerId);

    const team = await this.getTrainerTeamUseCase.execute(trainerId);

    return res.status(200).json({
      trainerId,
      total: team.length,
      team: team.map((item) => presentTrainerPokemon(item)),
    });
  }

  async list(_req: Request, res: Response) {
    const trainerPokemons = await this.listTrainerPokemonsUseCase.execute();

    return res.status(200).json({
      total: trainerPokemons.length,
      data: trainerPokemons.map((item) =>
        presentTrainerPokemon(item, { withTrainer: true }),
      ),
    });
  }

  async update(req: Request, res: Response) {
    const id = String(req.params.id);
    const { level, nickname } = req.body as UpdateTrainerPokemonInput;

    const updated = await this.updateTrainerPokemonUseCase.execute({
      id,
      level,
      nickname,
    });

    return res.status(200).json({
      message: 'Pokémon atualizado com sucesso!',
      data: presentTrainerPokemon(updated, { withTrainer: true }),
    });
  }
}
