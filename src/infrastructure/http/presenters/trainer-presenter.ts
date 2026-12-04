import { Trainer } from '../../../domain/entities/trainer';

/**
 * Formato público de um treinador.
 * O hash da senha NUNCA sai daqui. O e-mail só aparece para o próprio
 * treinador (ou admin), com `withEmail: true`.
 */
export function presentTrainer(
  trainer: Trainer,
  options: { withEmail?: boolean } = {},
) {
  return {
    id: trainer.id,
    name: trainer.name,
    ...(options.withEmail && { email: trainer.email }),
    city: trainer.city,
    role: trainer.role,
    createdAt: trainer.createdAt,
  };
}
