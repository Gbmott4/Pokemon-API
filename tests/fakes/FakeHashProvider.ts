import { IHashProvider } from '../../src/domain/providers/IHashProvider';

/** Hash falso e determinístico: evita o custo do bcrypt nos testes unitários. */
export class FakeHashProvider implements IHashProvider {
  async generateHash(payload: string): Promise<string> {
    return `hashed_${payload}`;
  }

  async compareHash(payload: string, hashed: string): Promise<boolean> {
    return `hashed_${payload}` === hashed;
  }
}
