import { Request, Response } from 'express';
import { GetPokemonUseCase } from '../../../application/use-cases/GetPokemonUseCase';
import { presentPokemon } from '../presenters/pokemon-presenter';

export class PokemonController {
  constructor(private getPokemonUseCase: GetPokemonUseCase) {}

  async getByIdOrName(req: Request, res: Response) {
    const pokemon = await this.getPokemonUseCase.execute(
      String(req.params.idOrName),
    );

    return res.status(200).json(presentPokemon(pokemon));
  }
}
