import { RegisterTrainerUseCase } from '../../application/use-cases/RegisterTrainerUseCase';
import { AuthenticateTrainerUseCase } from '../../application/use-cases/AuthenticateTrainerUseCase';
import { RefreshTokenUseCase } from '../../application/use-cases/RefreshTokenUseCase';
import { LogoutUseCase } from '../../application/use-cases/LogoutUseCase';
import { GetTrainerByIdUseCase } from '../../application/use-cases/GetTrainerByIdUseCase';
import { IssueTokensService } from '../../application/use-cases/IssueTokensService';
import { PrismaTrainerRepository } from '../../infrastructure/database/prisma/PrismaTrainerRepository';
import { PrismaTokenRepository } from '../../infrastructure/database/prisma/PrismaTokenRepository';
import { BcryptHashProvider } from '../../infrastructure/providers/BcryptHashProvider';
import { JwtTokenProvider } from '../../infrastructure/providers/JwtTokenProvider';
import { AuthController } from '../../infrastructure/http/controllers/AuthController';
import { env } from '../../infrastructure/config/env';

export function makeAuthController() {
  const trainerRepository = new PrismaTrainerRepository();
  const tokenRepository = new PrismaTokenRepository();
  const hashProvider = new BcryptHashProvider();
  const issueTokens = new IssueTokensService(
    new JwtTokenProvider(),
    tokenRepository,
    env.REFRESH_TOKEN_EXPIRES_IN_DAYS,
  );

  return new AuthController(
    new RegisterTrainerUseCase(trainerRepository, hashProvider),
    new AuthenticateTrainerUseCase(
      trainerRepository,
      hashProvider,
      issueTokens,
    ),
    new RefreshTokenUseCase(tokenRepository, trainerRepository, issueTokens),
    new LogoutUseCase(tokenRepository),
    new GetTrainerByIdUseCase(trainerRepository),
  );
}
