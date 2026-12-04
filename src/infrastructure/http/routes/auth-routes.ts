import { Router } from 'express';
import { makeAuthController } from '../../../main/factories/makeAuthController';
import { validateRequest } from '../middlewares/validate-request';
import { ensureAuthenticated } from '../middlewares/ensure-authenticated';
import { authRateLimiter } from '../middlewares/rate-limiter';
import {
  loginSchema,
  refreshTokenSchema,
  registerSchema,
} from '../schemas/auth-schemas';

const authRoutes = Router();

const authController = makeAuthController();

authRoutes.post(
  '/register',
  validateRequest({ body: registerSchema }),
  (req, res) => {
    /*
      #swagger.tags = ['Auth']
      #swagger.summary = 'Cadastra um treinador'
      #swagger.description = 'Cria a conta com a senha criptografada (bcrypt). Todo cadastro começa com o papel TRAINER.'

      #swagger.requestBody = {
        required: true,
        content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterDto' } } }
      }

      #swagger.responses[201] = {
        description: 'Treinador cadastrado',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterResponse' } } }
      }
      #swagger.responses[400] = { description: 'Dados inválidos', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
      #swagger.responses[409] = { description: 'E-mail já cadastrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    */

    return authController.register(req, res);
  },
);

authRoutes.post(
  '/login',
  authRateLimiter,
  validateRequest({ body: loginSchema }),
  (req, res) => {
    /*
      #swagger.tags = ['Auth']
      #swagger.summary = 'Faz login'
      #swagger.description = 'Devolve o access token (JWT, 15 min) e o refresh token (7 dias). Use o token no botão Authorize. Limite: 5 tentativas a cada 5 minutos por IP.'

      #swagger.requestBody = {
        required: true,
        content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginDto' } } }
      }

      #swagger.responses[200] = {
        description: 'Login realizado',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginResponse' } } }
      }
      #swagger.responses[400] = { description: 'Dados inválidos', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
      #swagger.responses[401] = { description: 'E-mail ou senha inválidos', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
      #swagger.responses[429] = { description: 'Muitas tentativas', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    */

    return authController.login(req, res);
  },
);

authRoutes.post(
  '/refresh-token',
  authRateLimiter,
  validateRequest({ body: refreshTokenSchema }),
  (req, res) => {
    /*
      #swagger.tags = ['Auth']
      #swagger.summary = 'Renova os tokens'
      #swagger.description = 'Troca um refresh token válido por um par novo (rotação: o refresh token usado deixa de valer).'

      #swagger.requestBody = {
        required: true,
        content: { 'application/json': { schema: { $ref: '#/components/schemas/RefreshTokenDto' } } }
      }

      #swagger.responses[200] = {
        description: 'Tokens renovados',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/TokensResponse' } } }
      }
      #swagger.responses[401] = { description: 'Refresh token inválido ou expirado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
      #swagger.responses[429] = { description: 'Muitas tentativas', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    */

    return authController.refresh(req, res);
  },
);

authRoutes.post('/logout', ensureAuthenticated, (req, res) => {
  /*
    #swagger.tags = ['Auth']
    #swagger.summary = 'Encerra a sessão'
    #swagger.description = 'Revoga o access token atual (blacklist) e apaga o refresh token.'
    #swagger.security = [{ "bearerAuth": [] }]

    #swagger.responses[200] = { description: 'Sessão encerrada' }
    #swagger.responses[401] = { description: 'Não autenticado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
  */

  return authController.logout(req, res);
});

authRoutes.get('/me', ensureAuthenticated, (req, res) => {
  /*
    #swagger.tags = ['Auth']
    #swagger.summary = 'Perfil do treinador logado'
    #swagger.security = [{ "bearerAuth": [] }]

    #swagger.responses[200] = {
      description: 'Perfil do treinador',
      content: { 'application/json': { schema: { $ref: '#/components/schemas/TrainerPrivateResponse' } } }
    }
    #swagger.responses[401] = { description: 'Não autenticado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
  */

  return authController.me(req, res);
});

export { authRoutes };
