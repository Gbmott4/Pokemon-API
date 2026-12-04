/**
 * Roda antes de cada arquivo de teste (setupFiles).
 * Carrega o .env.test (se existir) e garante valores seguros para o env.ts,
 * que encerra o processo se faltar alguma variável.
 */
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

const envTestPath = path.resolve(__dirname, '..', '.env.test');

if (fs.existsSync(envTestPath)) {
  dotenv.config({ path: envTestPath, override: true, quiet: true });
}

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET ??= 'segredo_de_teste_com_mais_de_32_caracteres_123';
process.env.DATABASE_URL ??=
  'postgresql://pokemon_user:pokemon_test@localhost:5432/pokemon_manager_test';
