export const ROLES = ['TRAINER', 'GYM_LEADER', 'ADMIN'] as const;

export type Role = (typeof ROLES)[number];

/**
 * Treinador = usuário do sistema.
 * `passwordHash` guarda só o hash da senha e nunca deve sair em respostas
 * (os presenters cuidam disso).
 */
export class Trainer {
  constructor(
    public readonly id: string,
    public name: string,
    public email: string,
    public city: string,
    public readonly passwordHash: string,
    public role: Role = 'TRAINER',
    public readonly createdAt?: Date,
  ) {}

  isAdmin(): boolean {
    return this.role === 'ADMIN';
  }
}
