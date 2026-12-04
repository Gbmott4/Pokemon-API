import { randomUUID } from 'crypto';
import { Role, Trainer } from '../../../domain/entities/trainer';
import { ITrainerRepository } from '../../../domain/repositories/ITrainerRepository';
import { ConflictError } from '../../../domain/errors/conflict-error';
import { NotFoundError } from '../../../domain/errors/not-found-error';

export class InMemoryTrainerRepository implements ITrainerRepository {
  public items: Trainer[] = [];

  async create(trainer: Trainer): Promise<Trainer> {
    if (this.items.some((item) => item.email === trainer.email)) {
      throw new ConflictError(
        'Já existe um treinador cadastrado com este e-mail.',
      );
    }

    const created = new Trainer(
      randomUUID(),
      trainer.name,
      trainer.email,
      trainer.city,
      trainer.passwordHash,
      trainer.role,
      new Date(),
    );

    this.items.push(created);

    return created;
  }

  async update(trainer: Trainer): Promise<Trainer> {
    const current = await this.findById(trainer.id);

    if (!current) {
      throw new NotFoundError('Treinador não encontrado.');
    }

    if (
      this.items.some(
        (item) => item.email === trainer.email && item.id !== trainer.id,
      )
    ) {
      throw new ConflictError(
        'Já existe um treinador cadastrado com este e-mail.',
      );
    }

    current.name = trainer.name;
    current.email = trainer.email;
    current.city = trainer.city;

    return current;
  }

  async updateRole(id: string, role: Role): Promise<Trainer> {
    const current = await this.findById(id);

    if (!current) {
      throw new NotFoundError('Treinador não encontrado.');
    }

    current.role = role;

    return current;
  }

  async findById(id: string): Promise<Trainer | null> {
    return this.items.find((item) => item.id === id) ?? null;
  }

  async findByEmail(email: string): Promise<Trainer | null> {
    const normalized = email.toLowerCase();

    return this.items.find((item) => item.email === normalized) ?? null;
  }

  async delete(id: string): Promise<void> {
    this.items = this.items.filter((item) => item.id !== id);
  }
}
