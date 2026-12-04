import { Role, Trainer } from '../../src/domain/entities/trainer';
import { InMemoryTrainerRepository } from '../../src/infrastructure/database/in-memory/InMemoryTrainerRepository';

/** Cria um treinador direto no repositório em memória. */
export async function makeTrainer(
  repo: InMemoryTrainerRepository,
  overrides: Partial<{
    name: string;
    email: string;
    city: string;
    password: string;
    role: Role;
  }> = {},
): Promise<Trainer> {
  const email =
    overrides.email ?? `${Math.random().toString(36).slice(2)}@kanto.com`;

  return repo.create(
    new Trainer(
      '',
      overrides.name ?? 'Treinador',
      email,
      overrides.city ?? 'Pallet',
      `hashed_${overrides.password ?? 'senha12345'}`,
      overrides.role ?? 'TRAINER',
    ),
  );
}
