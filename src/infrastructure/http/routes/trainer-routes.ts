import { Router } from 'express';
import { makeTrainerController } from '../../../main/factories/makeTrainerController';
import { validateRequest } from '../middlewares/validate-request';
import { ensureAuthenticated } from '../middlewares/ensure-authenticated';
import { ensureRole } from '../middlewares/ensure-role';
import {
  trainerIdParamsSchema,
  updateTrainerRoleSchema,
  updateTrainerSchema,
} from '../schemas/trainer-schemas';

const trainerRoutes = Router();

const trainerController = makeTrainerController();

// O cadastro agora é feito em POST /auth/register

trainerRoutes.get(
  '/:id',
  validateRequest({ params: trainerIdParamsSchema }),
  (req, res) => {
    /*
      #swagger.tags = ['Trainers']
      #swagger.summary = 'Busca um treinador por ID'
      #swagger.description = 'Rota pública: não mostra o e-mail.'

      #swagger.parameters['id'] = { in: 'path', description: 'UUID do treinador', required: true, type: 'string', format: 'uuid' }

      #swagger.responses[200] = {
        description: 'Treinador encontrado',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/TrainerPublicResponse' } } }
      }
      #swagger.responses[400] = { description: 'UUID inválido', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
      #swagger.responses[404] = { description: 'Treinador não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    */

    return trainerController.getById(req, res);
  },
);

trainerRoutes.put(
  '/:id',
  ensureAuthenticated,
  validateRequest({ params: trainerIdParamsSchema, body: updateTrainerSchema }),
  (req, res) => {
    /*
      #swagger.tags = ['Trainers']
      #swagger.summary = 'Atualiza um treinador'
      #swagger.description = 'Atualiza nome, e-mail e cidade. Só o próprio treinador ou um ADMIN.'
      #swagger.security = [{ "bearerAuth": [] }]

      #swagger.parameters['id'] = { in: 'path', description: 'UUID do treinador', required: true, type: 'string', format: 'uuid' }

      #swagger.requestBody = {
        required: true,
        content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateTrainerDto' } } }
      }

      #swagger.responses[200] = {
        description: 'Treinador atualizado',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/TrainerPrivateResponse' } } }
      }
      #swagger.responses[400] = { description: 'UUID ou dados inválidos', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
      #swagger.responses[401] = { description: 'Não autenticado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
      #swagger.responses[403] = { description: 'Não é o seu perfil', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
      #swagger.responses[404] = { description: 'Treinador não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
      #swagger.responses[409] = { description: 'E-mail já cadastrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    */

    return trainerController.update(req, res);
  },
);

trainerRoutes.delete(
  '/:id',
  ensureAuthenticated,
  validateRequest({ params: trainerIdParamsSchema }),
  (req, res) => {
    /*
      #swagger.tags = ['Trainers']
      #swagger.summary = 'Exclui um treinador'
      #swagger.description = 'Remove o treinador e os Pokémon dele. Só o próprio treinador ou um ADMIN.'
      #swagger.security = [{ "bearerAuth": [] }]

      #swagger.parameters['id'] = { in: 'path', description: 'UUID do treinador', required: true, type: 'string', format: 'uuid' }

      #swagger.responses[204] = { description: 'Treinador excluído' }
      #swagger.responses[401] = { description: 'Não autenticado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
      #swagger.responses[403] = { description: 'Não é o seu perfil', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
      #swagger.responses[404] = { description: 'Treinador não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    */

    return trainerController.delete(req, res);
  },
);

trainerRoutes.patch(
  '/:id/role',
  ensureAuthenticated,
  ensureRole(['GYM_LEADER', 'ADMIN']),
  validateRequest({
    params: trainerIdParamsSchema,
    body: updateTrainerRoleSchema,
  }),
  (req, res) => {
    /*
      #swagger.tags = ['Trainers']
      #swagger.summary = 'Altera o papel de um treinador (RBAC)'
      #swagger.description = 'Só GYM_LEADER ou ADMIN. Só um ADMIN concede ou retira o papel ADMIN, e ninguém altera o próprio papel.'
      #swagger.security = [{ "bearerAuth": [] }]

      #swagger.parameters['id'] = { in: 'path', description: 'UUID do treinador', required: true, type: 'string', format: 'uuid' }

      #swagger.requestBody = {
        required: true,
        content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateRoleDto' } } }
      }

      #swagger.responses[200] = {
        description: 'Papel atualizado',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/TrainerPublicResponse' } } }
      }
      #swagger.responses[400] = { description: 'Papel inválido', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
      #swagger.responses[401] = { description: 'Não autenticado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
      #swagger.responses[403] = { description: 'Papel sem permissão', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
      #swagger.responses[404] = { description: 'Treinador não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    */

    return trainerController.updateRole(req, res);
  },
);

export { trainerRoutes };
