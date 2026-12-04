import pino from 'pino';
import { env } from '../config/env';

/**
 * Logger estruturado.
 * - produção: JSON puro (o Render indexa as chaves);
 * - desenvolvimento: colorido com pino-pretty;
 * - testes: silencioso.
 * Senhas e tokens nunca aparecem nos logs (redact).
 */
export const logger = pino({
  level:
    env.NODE_ENV === 'test'
      ? 'silent'
      : env.NODE_ENV === 'production'
        ? 'info'
        : 'debug',
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'body.password',
      'body.token',
      'body.refreshToken',
    ],
    censor: '[REDACTED]',
  },
  transport:
    env.NODE_ENV === 'development'
      ? {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:standard',
            ignore: 'pid,hostname',
          },
        }
      : undefined,
});
