import { Router } from 'express';
import { makeTrainerPokemonController } from '../../../main/factories/makeTrainerPokemonController';
import { validateRequest } from '../middlewares/validate-request';
import { ensureAuthenticated } from '../middlewares/ensure-authenticated';
import {
  captureIdParamsSchema,
  catchPokemonSchema,
} from '../schemas/pokemon-schemas';

const meRoutes = Router();

const trainerPokemonController = makeTrainerPokemonController();

// Todas as rotas /me exigem login: o treinador vem do JWT
meRoutes.use(ensureAuthenticated);

meRoutes.get('/team', (req, res) => {
  /*
    #swagger.tags = ['Me']
    #swagger.summary = 'Minha equipe'
    #swagger.security = [{ "bearerAuth": [] }]

    #swagger.responses[200] = {
      description: 'Equipe do treinador logado',
      content: { 'application/json': { schema: { $ref: '#/components/schemas/TeamResponse' } } }
    }
    #swagger.responses[401] = { description: 'Não autenticado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
  */

  return trainerPokemonController.myTeam(req, res);
});

meRoutes.post(
  '/team/catch',
  validateRequest({ body: catchPokemonSchema }),
  (req, res) => {
    /*
      #swagger.tags = ['Me']
      #swagger.summary = 'Captura um Pokémon para a minha equipe'
      #swagger.description = 'O treinador é o do token JWT. Se a espécie não estiver no cache local, ela é buscada na PokéAPI e salva. level é opcional (padrão 1) e nickname também. Máximo de 6 Pokémon por equipe.'
      #swagger.security = [{ "bearerAuth": [] }]

      #swagger.requestBody = {
        required: true,
        content: { 'application/json': { schema: { $ref: '#/components/schemas/CapturePokemonDto' } } }
      }

      #swagger.responses[201] = {
        description: 'Pokémon capturado',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/CaptureResponse' } } }
      }
      #swagger.responses[400] = { description: 'Dados inválidos', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
      #swagger.responses[401] = { description: 'Não autenticado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
      #swagger.responses[404] = { description: 'Pokémon não encontrado na PokéAPI', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
      #swagger.responses[409] = { description: 'A equipe já tem 6 Pokémon', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    */

    return trainerPokemonController.catch(req, res);
  },
);

meRoutes.delete(
  '/team/:captureId',
  validateRequest({ params: captureIdParamsSchema }),
  (req, res) => {
    /*
      #swagger.tags = ['Me']
      #swagger.summary = 'Solta um Pokémon da minha equipe'
      #swagger.description = 'Só o dono autenticado pode soltar.'
      #swagger.security = [{ "bearerAuth": [] }]

      #swagger.parameters['captureId'] = {
        in: 'path',
        description: 'UUID do Pokémon do treinador',
        required: true,
        type: 'string',
        format: 'uuid'
      }

      #swagger.responses[204] = { description: 'Pokémon solto' }
      #swagger.responses[401] = { description: 'Não autenticado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
      #swagger.responses[403] = { description: 'O Pokémon não é seu', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
      #swagger.responses[404] = { description: 'Pokémon do treinador não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    */

    return trainerPokemonController.release(req, res);
  },
);

export { meRoutes };
