import { Router } from 'express';
import { prisma } from '../../database/prisma/client';

const healthRoutes = Router();

// Usada pelo Render para saber se o deploy subiu e se a API continua saudável
healthRoutes.get('/health', async (_req, res) => {
  /*
    #swagger.tags = ['Health']
    #swagger.summary = 'Healthcheck da API e do banco'
    #swagger.responses[200] = { description: 'API e banco funcionando' }
    #swagger.responses[503] = { description: 'Banco indisponível' }
  */
  try {
    await prisma.$queryRaw`SELECT 1`;

    return res.status(200).json({
      status: 'healthy',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      database: 'connected',
    });
  } catch {
    return res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      database: 'disconnected',
    });
  }
});

export { healthRoutes };
