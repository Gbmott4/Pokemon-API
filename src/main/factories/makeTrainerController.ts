import { GetTrainerByIdUseCase } from '../../application/use-cases/GetTrainerByIdUseCase';
import { UpdateTrainerUseCase } from '../../application/use-cases/UpdateTrainerUseCase';
import { DeleteTrainerUseCase } from '../../application/use-cases/DeleteTrainerUseCase';
import { UpdateTrainerRoleUseCase } from '../../application/use-cases/UpdateTrainerRoleUseCase';
import { PrismaTrainerRepository } from '../../infrastructure/database/prisma/PrismaTrainerRepository';
import { TrainerController } from '../../infrastructure/http/controllers/TrainerController';

export function makeTrainerController() {
  const trainerRepository = new PrismaTrainerRepository();

  return new TrainerController(
    new GetTrainerByIdUseCase(trainerRepository),
    new UpdateTrainerUseCase(trainerRepository),
    new DeleteTrainerUseCase(trainerRepository),
    new UpdateTrainerRoleUseCase(trainerRepository),
  );
}
