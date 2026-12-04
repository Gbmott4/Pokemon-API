import { Trainer } from '../../domain/entities/trainer';

export interface AuthTokensDTO {
  token: string;
  refreshToken: string;
}

export interface AuthResultDTO extends AuthTokensDTO {
  trainer: Trainer;
}

/** Quem está fazendo a requisição (vem do JWT). */
export interface RequesterDTO {
  id: string;
  role: Trainer['role'];
}
