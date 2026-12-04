import { Role } from '../../src/domain/entities/trainer';
import {
  AccessTokenPayload,
  ITokenProvider,
} from '../../src/domain/providers/ITokenProvider';

/** Gera tokens legíveis (sem JWT de verdade) para os testes unitários. */
export class FakeTokenProvider implements ITokenProvider {
  private counter = 0;

  generateAccessToken(trainerId: string, role: Role): string {
    this.counter += 1;
    return `access|${trainerId}|${role}|${this.counter}`;
  }

  verifyAccessToken(token: string): AccessTokenPayload {
    const [, sub, role] = token.split('|');
    return {
      sub,
      role: role as Role,
      exp: Math.floor(Date.now() / 1000) + 900,
    };
  }
}
