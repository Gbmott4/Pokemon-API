import { Router } from 'express';
import { makeTrainerPokemonController } from '../../../main/factories/makeTrainerPokemonController';
import { validateRequest } from '../middlewares/validate-request';
import { ensureAuthenticated } from '../middlewares/ensure-authenticated';
import {
  trainerPokemonIdParamsSchema,
  updateTrainerPokemonSchema,
} from '../schemas/pokemon-schemas';

const trainerPokemonController = makeTrainerPokemonController();

// Montadas em /api/v1/trainer-pokemons
const trainerPokemonRoutes = Router();

trainerPokemonRoutes.get('/', (req, res) => {
  /*
    #swagger.tags = ['Trainer Pokémon']
    #swagger.summary = 'Lista todos os Pokémon capturados'
    #swagger.description = 'Retorna todos os Pokémon que pertencem a algum treinador, com apelido, nível, dados da espécie e o nome do treinador.'

    #swagger.responses[200] = {
      description: 'Lista retornada com sucesso',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/TrainerPokemonListResponse' }
        }
      }
    }
  */

  return trainerPokemonController.list(req, res);
});

trainerPokemonRoutes.patch(
  '/:id',
  ensureAuthenticated,
  validateRequest({
    params: trainerPokemonIdParamsSchema,
    body: updateTrainerPokemonSchema,
  }),
  (req, res) => {
    /*
      #swagger.tags = ['Trainer Pokémon']
      #swagger.summary = 'Altera o nível e/ou o apelido de um Pokémon'
      #swagger.description = 'Atualização parcial: envie level, nickname ou os dois. Envie nickname: null para remover o apelido. Só o dono do Pokémon.'
      #swagger.security = [{ "bearerAuth": [] }]

      #swagger.parameters['id'] = {
        in: 'path',
        description: 'UUID do Pokémon do treinador',
        required: true,
        type: 'string',
        format: 'uuid'
      }

      #swagger.requestBody = {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/UpdateTrainerPokemonDto' }
          }
        }
      }

      #swagger.responses[200] = {
        description: 'Pokémon atualizado com sucesso',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/UpdateTrainerPokemonResponse' }
          }
        }
      }

      #swagger.responses[400] = {
        description: 'Dados inválidos ou nenhum campo informado',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' }
          }
        }
      }

      #swagger.responses[401] = {
        description: 'Não autenticado',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' }
          }
        }
      }

      #swagger.responses[403] = {
        description: 'O Pokémon não é seu',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' }
          }
        }
      }

      #swagger.responses[404] = {
        description: 'Pokémon do treinador não encontrado',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' }
          }
        }
      }
    */

    return trainerPokemonController.update(req, res);
  },
);

export { trainerPokemonRoutes };
