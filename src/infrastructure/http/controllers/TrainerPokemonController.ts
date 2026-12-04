import { Request, Response } from 'express';
import { CapturePokemonUseCase } from '../../../application/use-cases/CapturePokemonUseCase';
import { GetTrainerTeamUseCase } from '../../../application/use-cases/GetTrainerTeamUseCase';
import { ListTrainerPokemonsUseCase } from '../../../application/use-cases/ListTrainerPokemonsUseCase';
import { UpdateTrainerPokemonUseCase } from '../../../application/use-cases/UpdateTrainerPokemonUseCase';
import { ReleasePokemonUseCase } from '../../../application/use-cases/ReleasePokemonUseCase';
import {
  CatchPokemonInput,
  UpdateTrainerPokemonInput,
} from '../schemas/pokemon-schemas';
import { presentTrainerPokemon } from '../presenters/pokemon-presenter';
import { getAuthenticatedUser } from '../middlewares/authenticated-user';

export class TrainerPokemonController {
  constructor(
    private capturePokemonUseCase: CapturePokemonUseCase,
    private getTrainerTeamUseCase: GetTrainerTeamUseCase,
    private listTrainerPokemonsUseCase: ListTrainerPokemonsUseCase,
    private updateTrainerPokemonUseCase: UpdateTrainerPokemonUseCase,
    private releasePokemonUseCase: ReleasePokemonUseCase,
  ) {}

  // POST /me/team/catch — o treinador vem do JWT
  async catch(req: Request, res: Response) {
    const { id: trainerId } = getAuthenticatedUser(req);
    const { pokemonName, level, nickname } = req.body as CatchPokemonInput;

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

  // DELETE /me/team/:captureId — só o dono solta
  async release(req: Request, res: Response) {
    const { id: trainerId } = getAuthenticatedUser(req);

    await this.releasePokemonUseCase.execute({
      captureId: String(req.params.captureId),
      trainerId,
    });

    return res.status(204).send();
  }

  // GET /me/team
  async myTeam(req: Request, res: Response) {
    const { id: trainerId } = getAuthenticatedUser(req);

    return this.sendTeam(res, trainerId);
  }

  // GET /trainers/:trainerId/team (pública)
  async team(req: Request, res: Response) {
    return this.sendTeam(res, String(req.params.trainerId));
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

  // PATCH /trainer-pokemons/:id — só o dono altera
  async update(req: Request, res: Response) {
    const { id: trainerId } = getAuthenticatedUser(req);
    const { level, nickname } = req.body as UpdateTrainerPokemonInput;

    const updated = await this.updateTrainerPokemonUseCase.execute({
      id: String(req.params.id),
      trainerId,
      level,
      nickname,
    });

    return res.status(200).json({
      message: 'Pokémon atualizado com sucesso!',
      data: presentTrainerPokemon(updated, { withTrainer: true }),
    });
  }

  private async sendTeam(res: Response, trainerId: string) {
    const team = await this.getTrainerTeamUseCase.execute(trainerId);

    return res.status(200).json({
      trainerId,
      total: team.length,
      team: team.map((item) => presentTrainerPokemon(item)),
    });
  }
}
