/**
 * Roda UMA vez antes dos testes de integração:
 * recria o banco de testes do zero e aplica as migrations.
 */
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import dotenv from 'dotenv';

export default async function globalSetup(): Promise<void> {
  const envTestPath = path.resolve(__dirname, '..', '..', '.env.test');

  if (fs.existsSync(envTestPath)) {
    dotenv.config({ path: envTestPath, override: true, quiet: true });
  }

  const databaseUrl = process.env.DATABASE_URL ?? '';

  // Trava de segurança: nunca resetar um banco que não seja de testes
  const databaseName = databaseUrl.split('/').pop()?.split('?')[0] ?? '';

  if (!databaseName.includes('test')) {
    throw new Error(
      `DATABASE_URL dos testes deve apontar para um banco com "test" no nome (recebido: "${databaseName}"). Crie o .env.test.`,
    );
  }

  execSync('npx prisma migrate reset --force --skip-seed --skip-generate', {
    stdio: 'inherit',
    env: { ...process.env, DATABASE_URL: databaseUrl },
  });
}
