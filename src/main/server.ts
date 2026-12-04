// O env.ts valida as variáveis de ambiente antes de qualquer outra coisa (Fail-Fast)
import { env } from '../infrastructure/config/env';
import express, { NextFunction, Request, Response } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { swaggerUi, swaggerDocument } from './config/swagger';
import { helmetOptions } from '../infrastructure/http/config/helmet-options';
import { corsOptions } from '../infrastructure/http/config/cors-options';
import { apiRateLimiter } from '../infrastructure/http/middlewares/rate-limiter';
import { sanitizeRequest } from '../infrastructure/http/middlewares/sanitize-request';
import { errorHandler } from '@infrastructure/http/middlewares/error-handler';
import { authRoutes } from '../infrastructure/http/routes/auth-routes';
import { meRoutes } from '../infrastructure/http/routes/me-routes';
import { pokemonRoutes } from '../infrastructure/http/routes/pokemon-routes';
import { trainerRoutes } from '../infrastructure/http/routes/trainer-routes';
import { trainerTeamRoutes } from '../infrastructure/http/routes/trainer-team-routes';
import { trainerPokemonRoutes } from '../infrastructure/http/routes/trainer-pokemon-routes';

const app = express();

// 1. Headers de segurança (antes de tudo, para valerem até nas respostas de erro)
app.use(helmet(helmetOptions));

// 2. CORS com whitelist
app.use(cors(corsOptions));

// 3. Rate limit global (antes de ler o body)
app.use('/api', apiRateLimiter);

// 4. Body parsers com limite de tamanho
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// 5. Sanitização (anti-XSS)
app.use(sanitizeRequest);

if (env.NODE_ENV === 'development') {
  app.use((req: Request, _res: Response, next: NextFunction) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });
}

// 6. Documentação
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// 7. Rotas (o rate limit estrito de login fica nas próprias rotas de auth)
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/me', meRoutes);
app.use('/api/v1/pokemons', pokemonRoutes);
app.use('/api/v1/trainers', trainerRoutes);
app.use('/api/v1/trainers', trainerTeamRoutes);
app.use('/api/v1/trainer-pokemons', trainerPokemonRoutes);

// 8. Tratamento global de erros (sempre por último)
app.use(errorHandler);

app.listen(env.PORT, '0.0.0.0', () => {
  console.log(`⚡️ [server]: API rodando na porta ${env.PORT}`);
});
