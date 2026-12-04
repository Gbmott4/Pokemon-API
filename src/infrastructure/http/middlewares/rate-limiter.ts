import rateLimit from 'express-rate-limit';
import { env } from '../../config/env';

// Nos testes automatizados (NODE_ENV=test) os limites não atrapalham
const skip = () => env.NODE_ENV === 'test';

/** Limite geral da API: 100 requisições por IP a cada 15 minutos. */
export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  skip,
  message: {
    status: 'error',
    statusCode: 429,
    message:
      'Muitas requisições originadas deste IP. Tente novamente em 15 minutos.',
  },
});

/**
 * Limite estrito para login e renovação: 5 tentativas a cada 5 minutos.
 * `enabledInTest` liga o limite também nos testes (usado no teste do 429).
 */
export function createAuthRateLimiter({ enabledInTest = false } = {}) {
  return rateLimit({
    windowMs: 5 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => env.NODE_ENV === 'test' && !enabledInTest,
    message: {
      status: 'error',
      statusCode: 429,
      message:
        'Muitas tentativas de autenticação. Tente novamente em 5 minutos.',
    },
  });
}

export const authRateLimiter = createAuthRateLimiter();
