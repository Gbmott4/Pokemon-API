import { Request, Response } from 'express';
import { GetTrainerByIdUseCase } from '../../../application/use-cases/GetTrainerByIdUseCase';
import { UpdateTrainerUseCase } from '../../../application/use-cases/UpdateTrainerUseCase';
import { DeleteTrainerUseCase } from '../../../application/use-cases/DeleteTrainerUseCase';
import { UpdateTrainerRoleUseCase } from '../../../application/use-cases/UpdateTrainerRoleUseCase';
import {
  UpdateTrainerInput,
  UpdateTrainerRoleInput,
} from '../schemas/trainer-schemas';
import { presentTrainer } from '../presenters/trainer-presenter';
import { getAuthenticatedUser } from '../middlewares/authenticated-user';

export class TrainerController {
  constructor(
    private getTrainerByIdUseCase: GetTrainerByIdUseCase,
    private updateTrainerUseCase: UpdateTrainerUseCase,
    private deleteTrainerUseCase: DeleteTrainerUseCase,
    private updateTrainerRoleUseCase: UpdateTrainerRoleUseCase,
  ) {}

  // Pública: sem e-mail
  async getById(req: Request, res: Response) {
    const trainer = await this.getTrainerByIdUseCase.execute(
      String(req.params.id),
    );

    return res.status(200).json({ data: presentTrainer(trainer) });
  }

  async update(req: Request, res: Response) {
    const { name, email, city } = req.body as UpdateTrainerInput;

    const trainer = await this.updateTrainerUseCase.execute({
      id: String(req.params.id),
      name,
      email,
      city,
      requester: getAuthenticatedUser(req),
    });

    return res.status(200).json({
      message: 'Treinador atualizado com sucesso!',
      data: presentTrainer(trainer, { withEmail: true }),
    });
  }

  async delete(req: Request, res: Response) {
    await this.deleteTrainerUseCase.execute(
      String(req.params.id),
      getAuthenticatedUser(req),
    );

    return res.status(204).send();
  }

  async updateRole(req: Request, res: Response) {
    const { role } = req.body as UpdateTrainerRoleInput;

    const trainer = await this.updateTrainerRoleUseCase.execute({
      id: String(req.params.id),
      role,
      requester: getAuthenticatedUser(req),
    });

    return res.status(200).json({
      message: 'Papel do treinador atualizado com sucesso!',
      data: presentTrainer(trainer),
    });
  }
}
