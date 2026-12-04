import { z } from 'zod';
import { ROLES } from '../../../domain/entities/trainer';

export const trainerIdParamsSchema = z.object({
  id: z.string().uuid('O ID do treinador deve ser um UUID válido'),
});

// PUT /trainers/:id (a senha e o papel não mudam por aqui)
export const updateTrainerSchema = z.object({
  name: z.string().trim().min(3, 'O nome deve ter no mínimo 3 caracteres'),
  email: z.string().trim().toLowerCase().email('Informe um e-mail válido'),
  city: z.string().trim().min(2, 'A cidade deve ter no mínimo 2 caracteres'),
});

export type UpdateTrainerInput = z.infer<typeof updateTrainerSchema>;

// PATCH /trainers/:id/role
export const updateTrainerRoleSchema = z.object({
  role: z.enum(ROLES, {
    error: `O papel deve ser um destes: ${ROLES.join(', ')}`,
  }),
});

export type UpdateTrainerRoleInput = z.infer<typeof updateTrainerRoleSchema>;
