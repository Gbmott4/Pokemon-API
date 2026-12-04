import { Role, Trainer } from '../entities/trainer';

export interface ITrainerRepository {
  create(trainer: Trainer): Promise<Trainer>;
  /** Atualiza nome, e-mail e cidade. */
  update(trainer: Trainer): Promise<Trainer>;
  updateRole(id: string, role: Role): Promise<Trainer>;
  findById(id: string): Promise<Trainer | null>;
  findByEmail(email: string): Promise<Trainer | null>;
  delete(id: string): Promise<void>;
}
