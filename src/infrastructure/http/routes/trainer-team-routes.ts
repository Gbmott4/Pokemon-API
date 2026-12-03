import { Router } from 'express';
import { makeTrainerPokemonController } from '../../../main/factories/makeTrainerPokemonController';
import { validateRequest } from '../middlewares/validate-request';
import {
  capturePokemonSchema,
  trainerIdParamsSchema,
} from '../schemas/pokemon-schemas';

const trainerPokemonController = makeTrainerPokemonController();

// Montadas em /api/v1/trainers: captura e equipe de um treinador
const trainerTeamRoutes = Router();

trainerTeamRoutes.post(
  '/:trainerId/captures',
  validateRequest({
    params: capturePokemonSchema.shape.params,
    body: capturePokemonSchema.shape.body,
  }),
  (req, res) => {
    /*
      #swagger.tags = ['Trainer Pokémon']
      #swagger.summary = 'Captura um Pokémon'
      #swagger.description = 'Captura um Pokémon para a equipe do treinador. Se a espécie ainda não estiver no cache local, ela é buscada na PokéAPI e salva. O level é opcional (padrão 1) e o nickname também. Cada treinador pode ter no máximo 6 Pokémon.'

      #swagger.parameters['trainerId'] = {
        in: 'path',
        description: 'UUID do treinador',
        required: true,
        type: 'string',
        format: 'uuid'
      }

      #swagger.requestBody = {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/CapturePokemonDto' }
          }
        }
      }

      #swagger.responses[201] = {
        description: 'Pokémon capturado com sucesso',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/CaptureResponse' }
          }
        }
      }

      #swagger.responses[400] = {
        description: 'Dados de entrada inválidos',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' }
          }
        }
      }

      #swagger.responses[404] = {
        description: 'Treinador ou Pokémon não encontrado',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' }
          }
        }
      }

      #swagger.responses[409] = {
        description: 'O treinador já possui 6 Pokémon na equipe',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' }
          }
        }
      }
    */

    return trainerPokemonController.capture(req, res);
  },
);

trainerTeamRoutes.get(
  '/:trainerId/team',
  validateRequest({ params: trainerIdParamsSchema }),
  (req, res) => {
    /*
      #swagger.tags = ['Trainer Pokémon']
      #swagger.summary = 'Lista a equipe de um treinador'
      #swagger.description = 'Retorna os Pokémon do treinador (no máximo 6), com apelido, nível e os dados da espécie.'

      #swagger.parameters['trainerId'] = {
        in: 'path',
        description: 'UUID do treinador',
        required: true,
        type: 'string',
        format: 'uuid'
      }

      #swagger.responses[200] = {
        description: 'Equipe retornada com sucesso',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/TeamResponse' }
          }
        }
      }

      #swagger.responses[400] = {
        description: 'UUID inválido',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' }
          }
        }
      }

      #swagger.responses[404] = {
        description: 'Treinador não encontrado',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' }
          }
        }
      }
    */

    return trainerPokemonController.team(req, res);
  },
);

export { trainerTeamRoutes };
