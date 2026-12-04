/** Contrato de criptografia de senha (o domínio não conhece o bcrypt). */
export interface IHashProvider {
  generateHash(payload: string): Promise<string>;
  compareHash(payload: string, hashed: string): Promise<boolean>;
}
