import { Pokemon } from './pokemon';

export const MIN_LEVEL = 1;
export const MAX_LEVEL = 100;
export const MAX_NICKNAME_LENGTH = 20;
export const MAX_TEAM_SIZE = 6;

/**
 * Pokémon que pertence a um treinador.
 * Guarda o que é individual (apelido e nível); os dados da espécie
 * ficam em Pokemon e podem vir junto em `pokemon` nas consultas.
 */
export class TrainerPokemon {
  constructor(
    public readonly id: string,
    public readonly trainerId: string,
    public readonly pokemonId: number,
    public nickname: string | null,
    public level: number = MIN_LEVEL,
    public readonly capturedAt?: Date,
    public readonly pokemon?: Pokemon,
    public readonly trainerName?: string,
  ) {
    if (!Number.isInteger(level) || level < MIN_LEVEL || level > MAX_LEVEL) {
      throw new Error(
        `Level deve ser um número inteiro entre ${MIN_LEVEL} e ${MAX_LEVEL}.`,
      );
    }
  }
}
