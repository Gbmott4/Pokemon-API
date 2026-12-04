import { CorsOptions } from 'cors';
import { allowedOrigins } from '../../config/env';

export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    // Sem origin = Swagger local, curl, Insomnia, apps mobile
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    // Origem fora da lista: o navegador bloqueia a leitura da resposta
    return callback(null, false);
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
};
