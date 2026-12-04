// O env.ts valida as variáveis de ambiente antes de qualquer outra coisa (Fail-Fast)
import '../infrastructure/config/env';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { pinoHttp } from 'pino-http';
import { swaggerUi, swaggerDocument } from './config/swagger';
import { logger } from '../infrastructure/observability/logger';
import { helmetOptions } from '../infrastructure/http/config/helmet-options';
import { corsOptions } from '../infrastructure/http/config/cors-options';
import { apiRateLimiter } from '../infrastructure/http/middlewares/rate-limiter';
import { sanitizeRequest } from '../infrastructure/http/middlewares/sanitize-request';
import { errorHandler } from '../infrastructure/http/middlewares/error-handler';
import { healthRoutes } from '../infrastructure/http/routes/health-routes';
import { authRoutes } from '../infrastructure/http/routes/auth-routes';
import { meRoutes } from '../infrastructure/http/routes/me-routes';
import { pokemonRoutes } from '../infrastructure/http/routes/pokemon-routes';
import { trainerRoutes } from '../infrastructure/http/routes/trainer-routes';
import { trainerTeamRoutes } from '../infrastructure/http/routes/trainer-team-routes';
import { trainerPokemonRoutes } from '../infrastructure/http/routes/trainer-pokemon-routes';

/**
 * Monta o Express sem abrir porta. O server.ts chama o listen;
 * os testes de integração importam o app direto no Supertest.
 */
const app = express();

// O Render (e outros PaaS) ficam atrás de um proxy: o IP real vem no X-Forwarded-For
app.set('trust proxy', 1);

// 1. Headers de segurança (antes de tudo, para valerem até nas respostas de erro)
app.use(helmet(helmetOptions));

// 2. Log estruturado de cada requisição (sem logar o healthcheck)
app.use(
  pinoHttp({
    logger,
    autoLogging: { ignore: (req) => req.url === '/health' },
    // Loga só o essencial (sem headers, que podem ter tokens)
    serializers: {
      req: (req) => ({ id: req.id, method: req.method, url: req.url }),
      res: (res) => ({ statusCode: res.statusCode }),
    },
  }),
);

// 3. CORS com whitelist
app.use(cors(corsOptions));

// 4. Healthcheck antes do rate limit: o monitoramento nunca é bloqueado
app.use(healthRoutes);

// 5. Rate limit global (antes de ler o body)
app.use('/api', apiRateLimiter);

// 6. Body parsers com limite de tamanho
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// 7. Sanitização (anti-XSS)
app.use(sanitizeRequest);

// 8. Documentação
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// 9. Rotas (o rate limit estrito de login fica nas próprias rotas de auth)
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/me', meRoutes);
app.use('/api/v1/pokemons', pokemonRoutes);
app.use('/api/v1/trainers', trainerRoutes);
app.use('/api/v1/trainers', trainerTeamRoutes);
app.use('/api/v1/trainer-pokemons', trainerPokemonRoutes);

// 10. Tratamento global de erros (sempre por último)
app.use(errorHandler);

export { app };
