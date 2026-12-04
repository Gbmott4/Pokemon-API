import { Router } from 'express';
import { makeTrainerPokemonController } from '../../../main/factories/makeTrainerPokemonController';
import { validateRequest } from '../middlewares/validate-request';
import { trainerIdParamsSchema } from '../schemas/pokemon-schemas';

const trainerPokemonController = makeTrainerPokemonController();

// Montada em /api/v1/trainers: equipe de um treinador (pública).
// A captura agora é feita em POST /me/team/catch
const trainerTeamRoutes = Router();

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
