import { Router } from 'express';
import { makePokemonController } from '../../../main/factories/makePokemonController';
import { validateRequest } from '../middlewares/validate-request';
import { pokemonIdOrNameParamsSchema } from '../schemas/pokemon-schemas';

const pokemonRoutes = Router();

const pokemonController = makePokemonController();

// Consultar uma espécie (cache local → PokéAPI)
pokemonRoutes.get(
  '/:idOrName',
  validateRequest({ params: pokemonIdOrNameParamsSchema }),
  (req, res) => {
    /*
      #swagger.tags = ['Pokemons']
      #swagger.summary = 'Consulta uma espécie de Pokémon'
      #swagger.description = 'Busca a espécie pelo id da PokéAPI ou pelo nome. Procura primeiro no cache local (espécies já capturadas) e, se não encontrar, consulta a PokéAPI oficial. O resultado da PokéAPI não é salvo no banco.'

      #swagger.parameters['idOrName'] = {
        in: 'path',
        description: 'Id da PokéAPI (ex.: 25) ou nome (ex.: pikachu)',
        required: true,
        type: 'string',
        example: 'pikachu'
      }

      #swagger.responses[200] = {
        description: 'Espécie encontrada',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/Pokemon' }
          }
        }
      }

      #swagger.responses[404] = {
        description: 'Pokémon não encontrado na PokéAPI',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' }
          }
        }
      }
    */

    return pokemonController.getByIdOrName(req, res);
  },
);

export { pokemonRoutes };
