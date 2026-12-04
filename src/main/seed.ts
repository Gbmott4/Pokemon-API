/**
 * Cria (ou promove) o administrador inicial.
 * O register sempre cria TRAINER, então o primeiro ADMIN nasce aqui.
 *
 * Uso: npm run db:seed (dev) ou npm run db:seed:prod (imagem de produção).
 * Lê ADMIN_NAME, ADMIN_EMAIL e ADMIN_PASSWORD do ambiente (.env).
 */
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { BcryptHashProvider } from '../infrastructure/providers/BcryptHashProvider';

const prisma = new PrismaClient();

async function main() {
  const name = process.env.ADMIN_NAME ?? 'Administrador';
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password || password.length < 8) {
    console.error(
      '❌ Defina ADMIN_EMAIL e ADMIN_PASSWORD (mínimo 8 caracteres) no .env.',
    );
    process.exit(1);
  }

  const passwordHash = await new BcryptHashProvider().generateHash(password);

  const admin = await prisma.trainers.upsert({
    where: { email },
    create: {
      name,
      email,
      city: 'Pallet',
      password: passwordHash,
      role: 'ADMIN',
    },
    update: { role: 'ADMIN' },
  });

  console.log(`✅ Admin pronto: ${admin.email} (id ${admin.id})`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
