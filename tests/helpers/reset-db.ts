import { prisma } from '../../src/infrastructure/database/prisma/client';

/** Esvazia as tabelas (na ordem das chaves estrangeiras). */
export async function resetDatabase(): Promise<void> {
  await prisma.$transaction([
    prisma.trainer_pokemons.deleteMany(),
    prisma.refresh_tokens.deleteMany(),
    prisma.pokemons.deleteMany(),
    prisma.trainers.deleteMany(),
  ]);
}
