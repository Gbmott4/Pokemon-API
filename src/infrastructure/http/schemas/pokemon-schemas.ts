import { z } from 'zod';
import {
  MAX_LEVEL,
  MAX_NICKNAME_LENGTH,
  MIN_LEVEL,
} from '../../../domain/entities/trainer-pokemon';

const levelSchema = z
  .number()
  .int('O nível deve ser um número inteiro')
  .min(MIN_LEVEL, `O nível mínimo é ${MIN_LEVEL}`)
  .max(MAX_LEVEL, `O nível máximo é ${MAX_LEVEL}`);

const nicknameSchema = z
  .string()
  .trim()
  .min(1, 'O apelido não pode ser vazio')
  .max(
    MAX_NICKNAME_LENGTH,
    `O apelido deve ter no máximo ${MAX_NICKNAME_LENGTH} caracteres`,
  );

// GET /pokemons/:idOrName
export const pokemonIdOrNameParamsSchema = z.object({
  idOrName: z
    .string()
    .trim()
    .min(1, 'Informe o id ou o nome do Pokémon')
    .toLowerCase(),
});

// POST /me/team/catch (o treinador vem do JWT)
export const catchPokemonSchema = z.object({
  pokemonName: z
    .string()
    .trim()
    .min(1, 'O nome do Pokémon é obrigatório')
    .toLowerCase(),
  level: levelSchema.default(MIN_LEVEL),
  nickname: nicknameSchema.optional(),
});

export type CatchPokemonInput = z.infer<typeof catchPokemonSchema>;

// DELETE /me/team/:captureId
export const captureIdParamsSchema = z.object({
  captureId: z.string().uuid('O captureId deve ser um UUID válido'),
});

// GET /trainers/:trainerId/team
export const trainerIdParamsSchema = z.object({
  trainerId: z.string().uuid('O ID do treinador deve ser um UUID válido'),
});

// PATCH /trainer-pokemons/:id
export const trainerPokemonIdParamsSchema = z.object({
  id: z.string().uuid('O ID do Pokémon do treinador deve ser um UUID válido'),
});

// nickname: null remove o apelido
export const updateTrainerPokemonSchema = z
  .object({
    level: levelSchema.optional(),
    nickname: nicknameSchema.nullable().optional(),
  })
  .refine(
    (data) => data.level !== undefined || data.nickname !== undefined,
    'Informe pelo menos um campo para atualizar (level ou nickname)',
  );

export type UpdateTrainerPokemonInput = z.infer<
  typeof updateTrainerPokemonSchema
>;
