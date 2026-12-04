import { RegisterTrainerUseCase } from '@application/use-cases/RegisterTrainerUseCase';
import { AuthenticateTrainerUseCase } from '@application/use-cases/AuthenticateTrainerUseCase';
import { IssueTokensService } from '@application/use-cases/IssueTokensService';
import { RefreshTokenUseCase } from '@application/use-cases/RefreshTokenUseCase';
import { LogoutUseCase } from '@application/use-cases/LogoutUseCase';
import { ConflictError } from '@domain/errors/conflict-error';
import { UnauthorizedError } from '@domain/errors/unauthorized-error';
import { InMemoryTrainerRepository } from '@infrastructure/database/in-memory/InMemoryTrainerRepository';
import { InMemoryTokenRepository } from '@infrastructure/database/in-memory/InMemoryTokenRepository';
import { FakeHashProvider } from '@tests/fakes/FakeHashProvider';
import { FakeTokenProvider } from '@tests/fakes/FakeTokenProvider';
import { makeTrainer } from '@tests/helpers/factories';

describe('RegisterTrainerUseCase (unit)', () => {
  let trainers: InMemoryTrainerRepository;
  let sut: RegisterTrainerUseCase;

  beforeEach(() => {
    trainers = new InMemoryTrainerRepository();
    sut = new RegisterTrainerUseCase(trainers, new FakeHashProvider());
  });

  it('cadastra com senha em hash, papel TRAINER e e-mail em minúsculas', async () => {
    const trainer = await sut.execute({
      name: 'Ash Ketchum',
      email: '  ASH@Kanto.com ',
      city: 'Pallet',
      password: 'pikachu123',
    });

    expect(trainer.id).toBeTruthy();
    expect(trainer.email).toBe('ash@kanto.com');
    expect(trainer.passwordHash).toBe('hashed_pikachu123');
    expect(trainer.role).toBe('TRAINER');
    expect(trainers.items).toHaveLength(1);
  });

  it('rejeita e-mail já cadastrado com ConflictError', async () => {
    const input = {
      name: 'Gary',
      email: 'gary@kanto.com',
      city: 'Pallet',
      password: 'eevee12345',
    };
    await sut.execute(input);

    await expect(sut.execute(input)).rejects.toBeInstanceOf(ConflictError);
    expect(trainers.items).toHaveLength(1);
  });
});

describe('AuthenticateTrainerUseCase (unit)', () => {
  let trainers: InMemoryTrainerRepository;
  let tokens: InMemoryTokenRepository;
  let sut: AuthenticateTrainerUseCase;

  beforeEach(async () => {
    trainers = new InMemoryTrainerRepository();
    tokens = new InMemoryTokenRepository();
    const issue = new IssueTokensService(new FakeTokenProvider(), tokens, 7);
    sut = new AuthenticateTrainerUseCase(
      trainers,
      new FakeHashProvider(),
      issue,
    );

    await makeTrainer(trainers, {
      email: 'ash@kanto.com',
      password: 'pikachu123',
    });
  });

  it('autentica e devolve access token e refresh token salvo', async () => {
    const result = await sut.execute({
      email: 'ash@kanto.com',
      password: 'pikachu123',
    });

    expect(result.token).toContain(result.trainer.id);
    expect(result.trainer.email).toBe('ash@kanto.com');
    expect(tokens.refreshTokens).toHaveLength(1);
    expect(tokens.refreshTokens[0].token).toBe(result.refreshToken);
  });

  it('usa a mesma mensagem para e-mail inexistente e senha errada', async () => {
    const unknown = sut.execute({ email: 'nao@kanto.com', password: 'x' });
    const wrong = sut.execute({ email: 'ash@kanto.com', password: 'errada' });

    await expect(unknown).rejects.toBeInstanceOf(UnauthorizedError);
    await expect(wrong).rejects.toBeInstanceOf(UnauthorizedError);
    await expect(
      sut.execute({ email: 'nao@kanto.com', password: 'x' }),
    ).rejects.toMatchObject({ message: 'E-mail ou senha inválidos.' });
    await expect(
      sut.execute({ email: 'ash@kanto.com', password: 'errada' }),
    ).rejects.toMatchObject({ message: 'E-mail ou senha inválidos.' });
  });
});

describe('IssueTokensService (unit)', () => {
  it('salva o refresh token com a validade configurada em dias', async () => {
    const tokens = new InMemoryTokenRepository();
    const trainers = new InMemoryTrainerRepository();
    const trainer = await makeTrainer(trainers);
    const sut = new IssueTokensService(new FakeTokenProvider(), tokens, 7);

    const before = Date.now();
    await sut.execute(trainer);

    const days =
      (tokens.refreshTokens[0].expiresAt.getTime() - before) / 86_400_000;
    expect(days).toBeGreaterThan(6.99);
    expect(days).toBeLessThan(7.01);
  });
});

describe('RefreshTokenUseCase (unit)', () => {
  let trainers: InMemoryTrainerRepository;
  let tokens: InMemoryTokenRepository;
  let sut: RefreshTokenUseCase;

  beforeEach(() => {
    trainers = new InMemoryTrainerRepository();
    tokens = new InMemoryTokenRepository();
    const issue = new IssueTokensService(new FakeTokenProvider(), tokens, 7);
    sut = new RefreshTokenUseCase(tokens, trainers, issue);
  });

  const inSeconds = (seconds: number) => new Date(Date.now() + seconds * 1000);

  it('emite um par novo e queima o refresh token usado (rotação)', async () => {
    const trainer = await makeTrainer(trainers);
    await tokens.createRefreshToken(
      trainer.id,
      'refresh-antigo',
      inSeconds(3600),
    );

    const result = await sut.execute('refresh-antigo');

    expect(result.token).toContain(trainer.id);
    expect(result.refreshToken).not.toBe('refresh-antigo');
    expect(tokens.refreshTokens).toHaveLength(1);
    expect(tokens.refreshTokens[0].token).toBe(result.refreshToken);
    await expect(sut.execute('refresh-antigo')).rejects.toBeInstanceOf(
      UnauthorizedError,
    );
  });

  it('rejeita refresh token inexistente', async () => {
    await expect(sut.execute('nao-existe')).rejects.toBeInstanceOf(
      UnauthorizedError,
    );
  });

  // Análise de valor limite: 1 minuto antes de vencer x 1 segundo depois
  it('aceita refresh token a 1 minuto de vencer', async () => {
    const trainer = await makeTrainer(trainers);
    await tokens.createRefreshToken(
      trainer.id,
      'quase-vencendo',
      inSeconds(60),
    );

    await expect(sut.execute('quase-vencendo')).resolves.toHaveProperty(
      'token',
    );
  });

  it('rejeita refresh token vencido há 1 segundo e o remove', async () => {
    const trainer = await makeTrainer(trainers);
    await tokens.createRefreshToken(trainer.id, 'vencido', inSeconds(-1));

    await expect(sut.execute('vencido')).rejects.toMatchObject({
      statusCode: 401,
      message: 'Refresh token expirado. Faça login novamente.',
    });
    expect(tokens.refreshTokens).toHaveLength(0);
  });

  it('rejeita se o treinador dono do token não existe mais', async () => {
    await tokens.createRefreshToken(
      'treinador-apagado',
      'orfao',
      inSeconds(60),
    );

    await expect(sut.execute('orfao')).rejects.toBeInstanceOf(
      UnauthorizedError,
    );
  });
});

describe('LogoutUseCase (unit)', () => {
  it('revoga o access token pelo tempo restante e apaga o refresh token', async () => {
    const tokens = new InMemoryTokenRepository();
    await tokens.createRefreshToken(
      't1',
      'refresh',
      new Date(Date.now() + 60_000),
    );
    const exp = Math.floor(Date.now() / 1000) + 600;

    await new LogoutUseCase(tokens).execute({
      trainerId: 't1',
      accessToken: 'access-token',
      accessTokenExp: exp,
    });

    expect(await tokens.isAccessTokenRevoked('access-token')).toBe(true);
    expect(tokens.refreshTokens).toHaveLength(0);
  });

  it('não guarda na blacklist um token que já expirou', async () => {
    const tokens = new InMemoryTokenRepository();

    await new LogoutUseCase(tokens).execute({
      trainerId: 't1',
      accessToken: 'token-velho',
      accessTokenExp: Math.floor(Date.now() / 1000) - 10,
    });

    expect(tokens.revoked.size).toBe(0);
  });
});
