import { UpdateTrainerPokemonUseCase } from '@application/use-cases/UpdateTrainerPokemonUseCase';
import { ReleasePokemonUseCase } from '@application/use-cases/ReleasePokemonUseCase';
import { GetTrainerTeamUseCase } from '@application/use-cases/GetTrainerTeamUseCase';
import { ListTrainerPokemonsUseCase } from '@application/use-cases/ListTrainerPokemonsUseCase';
import { TrainerPokemon } from '@domain/entities/trainer-pokemon';
import { BadRequestError } from '@domain/errors/bad-request-error';
import { ForbiddenError } from '@domain/errors/forbidden-error';
import { NotFoundError } from '@domain/errors/not-found-error';
import { InMemoryPokemonRepository } from '@infrastructure/database/in-memory/InMemoryPokemonRepository';
import { InMemoryTrainerPokemonRepository } from '@infrastructure/database/in-memory/InMemoryTrainerPokemonRepository';
import { InMemoryTrainerRepository } from '@infrastructure/database/in-memory/InMemoryTrainerRepository';
import { makeTrainer } from '@tests/helpers/factories';

describe('Pokémon do treinador (unit)', () => {
  let trainers: InMemoryTrainerRepository;
  let species: InMemoryPokemonRepository;
  let team: InMemoryTrainerPokemonRepository;
  let ashId: string;
  let mistyId: string;
  let captureId: string;

  beforeEach(async () => {
    trainers = new InMemoryTrainerRepository();
    species = new InMemoryPokemonRepository();
    await species.save({
      id: 25,
      name: 'pikachu',
      types: ['electric'],
      sprite: null,
      hp: 35,
      attack: 55,
      defense: 40,
    });

    const ash = await makeTrainer(trainers, { name: 'Ash' });
    const misty = await makeTrainer(trainers, { name: 'Misty' });
    ashId = ash.id;
    mistyId = misty.id;

    team = new InMemoryTrainerPokemonRepository(
      species,
      new Map([
        [ashId, 'Ash'],
        [mistyId, 'Misty'],
      ]),
    );

    captureId = (
      await team.create(new TrainerPokemon('', ashId, 25, 'Faísca', 5))
    ).id;
  });

  describe('UpdateTrainerPokemonUseCase', () => {
    let sut: UpdateTrainerPokemonUseCase;
    beforeEach(() => {
      sut = new UpdateTrainerPokemonUseCase(team);
    });

    it('o dono altera nível e apelido', async () => {
      const updated = await sut.execute({
        id: captureId,
        trainerId: ashId,
        level: 30,
        nickname: ' Raio ',
      });

      expect(updated.level).toBe(30);
      expect(updated.nickname).toBe('Raio');
    });

    it('nickname null remove o apelido sem mexer no nível', async () => {
      const updated = await sut.execute({
        id: captureId,
        trainerId: ashId,
        nickname: null,
      });

      expect(updated.nickname).toBeNull();
      expect(updated.level).toBe(5);
    });

    it('outro treinador recebe ForbiddenError', async () => {
      await expect(
        sut.execute({ id: captureId, trainerId: mistyId, level: 99 }),
      ).rejects.toBeInstanceOf(ForbiddenError);
    });

    it('sem nenhum campo lança BadRequestError', async () => {
      await expect(
        sut.execute({ id: captureId, trainerId: ashId }),
      ).rejects.toBeInstanceOf(BadRequestError);
    });

    it('captura inexistente lança NotFoundError', async () => {
      await expect(
        sut.execute({ id: 'nao-existe', trainerId: ashId, level: 2 }),
      ).rejects.toBeInstanceOf(NotFoundError);
    });
  });

  describe('ReleasePokemonUseCase', () => {
    let sut: ReleasePokemonUseCase;
    beforeEach(() => {
      sut = new ReleasePokemonUseCase(team);
    });

    it('o dono solta o Pokémon', async () => {
      await sut.execute({ captureId, trainerId: ashId });
      expect(team.items).toHaveLength(0);
    });

    it('outro treinador não pode soltar (ForbiddenError)', async () => {
      await expect(
        sut.execute({ captureId, trainerId: mistyId }),
      ).rejects.toBeInstanceOf(ForbiddenError);
      expect(team.items).toHaveLength(1);
    });

    it('captura inexistente lança NotFoundError', async () => {
      await expect(
        sut.execute({ captureId: 'nao-existe', trainerId: ashId }),
      ).rejects.toBeInstanceOf(NotFoundError);
    });
  });

  describe('GetTrainerTeamUseCase e ListTrainerPokemonsUseCase', () => {
    it('lista a equipe de um treinador com os dados da espécie', async () => {
      const result = await new GetTrainerTeamUseCase(trainers, team).execute(
        ashId,
      );

      expect(result).toHaveLength(1);
      expect(result[0].pokemon?.name).toBe('pikachu');
    });

    it('equipe de treinador inexistente lança NotFoundError', async () => {
      await expect(
        new GetTrainerTeamUseCase(trainers, team).execute('nao-existe'),
      ).rejects.toBeInstanceOf(NotFoundError);
    });

    it('lista todos os Pokémon capturados com o nome do treinador', async () => {
      await team.create(new TrainerPokemon('', mistyId, 25, null, 1));

      const all = await new ListTrainerPokemonsUseCase(team).execute();

      expect(all.map((tp) => tp.trainerName).sort()).toEqual(['Ash', 'Misty']);
    });
  });
});
