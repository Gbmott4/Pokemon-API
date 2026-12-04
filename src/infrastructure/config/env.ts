import 'dotenv/config';
import { z } from 'zod';

/**
 * Valida as variáveis de ambiente no boot (Fail-Fast).
 * Se algo estiver faltando ou inválido, a API nem sobe.
 * No resto do código use `env.X`, nunca `process.env.X`.
 */
const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(3333),

  DATABASE_URL: z
    .string()
    .url('DATABASE_URL deve ser uma URL de conexão válida')
    .startsWith('postgres', 'DATABASE_URL deve ser uma URL do PostgreSQL'),

  JWT_SECRET: z.string().min(32, 'JWT_SECRET deve ter no mínimo 32 caracteres'),
  JWT_EXPIRES_IN: z
    .string()
    .regex(/^\d+[smhd]$/, 'JWT_EXPIRES_IN deve ser algo como 15m, 1h ou 1d')
    .default('15m'),
  REFRESH_TOKEN_EXPIRES_IN_DAYS: z.coerce.number().int().positive().default(7),

  // Origens liberadas no CORS (separe várias por vírgula)
  FRONTEND_URL: z.string().default('http://localhost:3000'),

  POKEAPI_BASE_URL: z
    .string()
    .url()
    .default('https://pokeapi.co/api/v2/pokemon'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Variáveis de ambiente inválidas ou ausentes:');
  console.error(z.prettifyError(parsed.error));
  process.exit(1);
}

export const env = parsed.data;

export const allowedOrigins = env.FRONTEND_URL.split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
