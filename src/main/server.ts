import { app } from './app';
import { env } from '../infrastructure/config/env';
import { logger } from '../infrastructure/observability/logger';
import { prisma } from '../infrastructure/database/prisma/client';

const server = app.listen(env.PORT, '0.0.0.0', () => {
  logger.info(
    `⚡️ PokéManager API rodando em modo [${env.NODE_ENV}] na porta ${env.PORT}`,
  );
});

/**
 * Graceful shutdown: ao receber SIGTERM/SIGINT (deploy, restart, Ctrl+C),
 * para de aceitar conexões, espera as requisições em andamento terminarem
 * e fecha o pool do Prisma antes de sair.
 */
let shuttingDown = false;

function gracefulShutdown(signal: string): void {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;

  logger.warn(`Sinal ${signal} recebido. Encerrando servidor e conexões...`);

  server.close(async () => {
    await prisma.$disconnect();
    logger.info('Conexões encerradas com segurança. Processo finalizado.');
    process.exit(0);
  });

  // Força a saída se alguma conexão ficar presa
  setTimeout(() => {
    logger.error('Tempo limite de encerramento excedido. Forçando saída.');
    process.exit(1);
  }, 10_000).unref();
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
