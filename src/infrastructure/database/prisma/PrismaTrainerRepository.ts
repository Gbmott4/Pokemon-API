import { Role, Trainer } from '../../../domain/entities/trainer';
import { ITrainerRepository } from '../../../domain/repositories/ITrainerRepository';
import { ConflictError } from '../../../domain/errors/conflict-error';
import { prisma } from './client';
import { Prisma, trainers } from '@prisma/client';

function toTrainer(row: trainers): Trainer {
  return new Trainer(
    row.id,
    row.name,
    row.email,
    row.city,
    row.password,
    row.role,
    row.created_at ?? undefined,
  );
}

function rethrowEmailConflict(error: unknown): never {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  ) {
    throw new ConflictError(
      'Já existe um treinador cadastrado com este e-mail.',
    );
  }

  throw error;
}

export class PrismaTrainerRepository implements ITrainerRepository {
  async create(trainer: Trainer): Promise<Trainer> {
    try {
      const row = await prisma.trainers.create({
        data: {
          name: trainer.name,
          email: trainer.email,
          city: trainer.city,
          password: trainer.passwordHash,
          role: trainer.role,
        },
      });

      return toTrainer(row);
    } catch (error: unknown) {
      rethrowEmailConflict(error);
    }
  }

  async update(trainer: Trainer): Promise<Trainer> {
    try {
      const row = await prisma.trainers.update({
        where: { id: trainer.id },
        data: {
          name: trainer.name,
          email: trainer.email,
          city: trainer.city,
        },
      });

      return toTrainer(row);
    } catch (error: unknown) {
      rethrowEmailConflict(error);
    }
  }

  async updateRole(id: string, role: Role): Promise<Trainer> {
    const row = await prisma.trainers.update({
      where: { id },
      data: { role },
    });

    return toTrainer(row);
  }

  async findById(id: string): Promise<Trainer | null> {
    const row = await prisma.trainers.findUnique({ where: { id } });

    return row ? toTrainer(row) : null;
  }

  async findByEmail(email: string): Promise<Trainer | null> {
    const row = await prisma.trainers.findUnique({
      where: { email: email.toLowerCase() },
    });

    return row ? toTrainer(row) : null;
  }

  async delete(id: string): Promise<void> {
    await prisma.trainers.delete({ where: { id } });
  }
}
