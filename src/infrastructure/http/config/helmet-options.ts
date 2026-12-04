import { HelmetOptions } from 'helmet';

export const helmetOptions: HelmetOptions = {
  // Esconde o X-Powered-By: Express
  hidePoweredBy: true,
  // Força HTTPS por 1 ano (o navegador ignora em http://localhost)
  hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
  // Anti-clickjacking: ninguém embute a API em <iframe>
  frameguard: { action: 'deny' },
  // Bloqueia MIME sniffing
  noSniff: true,
  // CSP liberada só o necessário para o Swagger UI funcionar
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
    },
  },
};
