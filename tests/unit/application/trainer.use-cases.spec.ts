import { UpdateTrainerRoleUseCase } from '@application/use-cases/UpdateTrainerRoleUseCase';
import { UpdateTrainerUseCase } from '@application/use-cases/UpdateTrainerUseCase';
import { DeleteTrainerUseCase } from '@application/use-cases/DeleteTrainerUseCase';
import { GetTrainerByIdUseCase } from '@application/use-cases/GetTrainerByIdUseCase';
import { Trainer } from '@domain/entities/trainer';
import { ForbiddenError } from '@domain/errors/forbidden-error';
import { NotFoundError } from '@domain/errors/not-found-error';
import { InMemoryTrainerRepository } from '@infrastructure/database/in-memory/InMemoryTrainerRepository';
import { makeTrainer } from '@tests/helpers/factories';

const as = (t: Trainer) => ({ id: t.id, role: t.role });

describe('UpdateTrainerRoleUseCase — regras de RBAC (unit)', () => {
  let repo: InMemoryTrainerRepository;
  let sut: UpdateTrainerRoleUseCase;
  let admin: Trainer;
  let leader: Trainer;
  let trainer: Trainer;

  beforeEach(async () => {
    repo = new InMemoryTrainerRepository();
    sut = new UpdateTrainerRoleUseCase(repo);
    admin = await makeTrainer(repo, { role: 'ADMIN' });
    leader = await makeTrainer(repo, { role: 'GYM_LEADER' });
    trainer = await makeTrainer(repo);
  });

  it('GYM_LEADER promove TRAINER a GYM_LEADER', async () => {
    const result = await sut.execute({
      id: trainer.id,
      role: 'GYM_LEADER',
      requester: as(leader),
    });
    expect(result.role).toBe('GYM_LEADER');
  });

  it('GYM_LEADER não concede ADMIN', async () => {
    await expect(
      sut.execute({ id: trainer.id, role: 'ADMIN', requester: as(leader) }),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('GYM_LEADER não rebaixa um ADMIN', async () => {
    await expect(
      sut.execute({ id: admin.id, role: 'TRAINER', requester: as(leader) }),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('ADMIN concede ADMIN', async () => {
    const result = await sut.execute({
      id: trainer.id,
      role: 'ADMIN',
      requester: as(admin),
    });
    expect(result.role).toBe('ADMIN');
  });

  it('ninguém altera o próprio papel', async () => {
    await expect(
      sut.execute({ id: admin.id, role: 'TRAINER', requester: as(admin) }),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('treinador inexistente lança NotFoundError', async () => {
    await expect(
      sut.execute({ id: 'nao-existe', role: 'TRAINER', requester: as(admin) }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe('UpdateTrainerUseCase / DeleteTrainerUseCase — dono ou ADMIN (unit)', () => {
  let repo: InMemoryTrainerRepository;
  let ash: Trainer;
  let misty: Trainer;
  let admin: Trainer;

  beforeEach(async () => {
    repo = new InMemoryTrainerRepository();
    ash = await makeTrainer(repo, { name: 'Ash', email: 'ash@kanto.com' });
    misty = await makeTrainer(repo, { name: 'Misty' });
    admin = await makeTrainer(repo, { role: 'ADMIN' });
  });

  it('o próprio treinador atualiza o perfil (e-mail em minúsculas)', async () => {
    const updated = await new UpdateTrainerUseCase(repo).execute({
      id: ash.id,
      name: 'Ash K.',
      email: 'ASH.K@Kanto.com',
      city: 'Viridian',
      requester: as(ash),
    });

    expect(updated).toMatchObject({
      name: 'Ash K.',
      email: 'ash.k@kanto.com',
      city: 'Viridian',
    });
  });

  it('ADMIN atualiza o perfil de outro treinador', async () => {
    const updated = await new UpdateTrainerUseCase(repo).execute({
      id: ash.id,
      name: 'Ash',
      email: 'ash@kanto.com',
      city: 'Cerulean',
      requester: as(admin),
    });
    expect(updated.city).toBe('Cerulean');
  });

  it('outro treinador não atualiza (ForbiddenError)', async () => {
    await expect(
      new UpdateTrainerUseCase(repo).execute({
        id: ash.id,
        name: 'X',
        email: 'x@kanto.com',
        city: 'X',
        requester: as(misty),
      }),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('atualizar treinador inexistente lança NotFoundError', async () => {
    await expect(
      new UpdateTrainerUseCase(repo).execute({
        id: 'nao-existe',
        name: 'X',
        email: 'x@kanto.com',
        city: 'X',
        requester: as(admin),
      }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('o próprio treinador exclui a conta; outro não pode', async () => {
    const sut = new DeleteTrainerUseCase(repo);

    await expect(sut.execute(ash.id, as(misty))).rejects.toBeInstanceOf(
      ForbiddenError,
    );
    await sut.execute(ash.id, as(ash));

    expect(await repo.findById(ash.id)).toBeNull();
  });

  it('ADMIN exclui qualquer treinador; inexistente dá NotFoundError', async () => {
    const sut = new DeleteTrainerUseCase(repo);

    await sut.execute(misty.id, as(admin));
    expect(await repo.findById(misty.id)).toBeNull();

    await expect(sut.execute('nao-existe', as(admin))).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });

  it('GetTrainerByIdUseCase lança NotFoundError para id inexistente', async () => {
    const sut = new GetTrainerByIdUseCase(repo);

    await expect(sut.execute(ash.id)).resolves.toBe(ash);
    await expect(sut.execute('nao-existe')).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });
});
