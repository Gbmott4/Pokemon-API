import swaggerUi from 'swagger-ui-express';
import generatedDocument from './swagger-output.json';

// Servidor relativo: o "Try it out" funciona em localhost e em produção
const swaggerDocument = {
  ...generatedDocument,
  servers: [{ url: '/', description: 'Servidor atual' }],
};

export { swaggerUi, swaggerDocument };
