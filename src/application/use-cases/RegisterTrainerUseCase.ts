import { Trainer } from '../../domain/entities/trainer';
import { ConflictError } from '../../domain/errors/conflict-error';
import { ITrainerRepository } from '../../domain/repositories/ITrainerRepository';
import { IHashProvider } from '../../domain/providers/IHashProvider';

export interface RegisterTrainerDTO {
  name: string;
  email: string;
  city: string;
  password: string;
}

/** Cadastra um treinador. Todo cadastro começa com o papel TRAINER. */
export class RegisterTrainerUseCase {
  constructor(
    private trainerRepository: ITrainerRepository,
    private hashProvider: IHashProvider,
  ) {}

  async execute(data: RegisterTrainerDTO): Promise<Trainer> {
    const email = data.email.trim().toLowerCase();

    if (await this.trainerRepository.findByEmail(email)) {
      throw new ConflictError(
        'Já existe um treinador cadastrado com este e-mail.',
      );
    }

    const passwordHash = await this.hashProvider.generateHash(data.password);

    return this.trainerRepository.create(
      new Trainer('', data.name, email, data.city, passwordHash, 'TRAINER'),
    );
  }
}
