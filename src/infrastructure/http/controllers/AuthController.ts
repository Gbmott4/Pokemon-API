import { Request, Response } from 'express';
import { RegisterTrainerUseCase } from '../../../application/use-cases/RegisterTrainerUseCase';
import { AuthenticateTrainerUseCase } from '../../../application/use-cases/AuthenticateTrainerUseCase';
import { RefreshTokenUseCase } from '../../../application/use-cases/RefreshTokenUseCase';
import { LogoutUseCase } from '../../../application/use-cases/LogoutUseCase';
import { GetTrainerByIdUseCase } from '../../../application/use-cases/GetTrainerByIdUseCase';
import {
  LoginInput,
  RefreshTokenInput,
  RegisterInput,
} from '../schemas/auth-schemas';
import { presentTrainer } from '../presenters/trainer-presenter';
import { getAuthenticatedUser } from '../middlewares/authenticated-user';
import { UnauthorizedError } from '../../../domain/errors/unauthorized-error';

export class AuthController {
  constructor(
    private registerTrainerUseCase: RegisterTrainerUseCase,
    private authenticateTrainerUseCase: AuthenticateTrainerUseCase,
    private refreshTokenUseCase: RefreshTokenUseCase,
    private logoutUseCase: LogoutUseCase,
    private getTrainerByIdUseCase: GetTrainerByIdUseCase,
  ) {}

  async register(req: Request, res: Response) {
    const trainer = await this.registerTrainerUseCase.execute(
      req.body as RegisterInput,
    );

    return res.status(201).json({
      message: 'Treinador cadastrado com sucesso!',
      data: presentTrainer(trainer, { withEmail: true }),
    });
  }

  async login(req: Request, res: Response) {
    const { trainer, token, refreshToken } =
      await this.authenticateTrainerUseCase.execute(req.body as LoginInput);

    return res.status(200).json({
      data: {
        trainer: presentTrainer(trainer, { withEmail: true }),
        token,
        refreshToken,
      },
    });
  }

  async refresh(req: Request, res: Response) {
    const { refreshToken } = req.body as RefreshTokenInput;

    const tokens = await this.refreshTokenUseCase.execute(refreshToken);

    return res.status(200).json({ data: tokens });
  }

  async logout(req: Request, res: Response) {
    const user = getAuthenticatedUser(req);

    if (!req.accessToken) {
      throw new UnauthorizedError('Usuário não autenticado.');
    }

    await this.logoutUseCase.execute({
      trainerId: user.id,
      accessToken: req.accessToken.value,
      accessTokenExp: req.accessToken.exp,
    });

    return res.status(200).json({ message: 'Sessão encerrada com sucesso!' });
  }

  async me(req: Request, res: Response) {
    const user = getAuthenticatedUser(req);

    const trainer = await this.getTrainerByIdUseCase.execute(user.id);

    return res
      .status(200)
      .json({ data: presentTrainer(trainer, { withEmail: true }) });
  }
}
