import { CapturePokemonUseCase } from '@application/use-cases/CapturePokemonUseCase';
import { GetPokemonUseCase } from '@application/use-cases/GetPokemonUseCase';
import { BadRequestError } from '@domain/errors/bad-request-error';
import { ConflictError } from '@domain/errors/conflict-error';
import { NotFoundError } from '@domain/errors/not-found-error';
import { MAX_TEAM_SIZE } from '@domain/entities/trainer-pokemon';
import { InMemoryTrainerRepository } from '@infrastructure/database/in-memory/InMemoryTrainerRepository';
import { InMemoryPokemonRepository } from '@infrastructure/database/in-memory/InMemoryPokemonRepository';
import { InMemoryTrainerPokemonRepository } from '@infrastructure/database/in-memory/InMemoryTrainerPokemonRepository';
import { FakePokeApiGateway } from '@tests/fakes/FakePokeApiGateway';
import { makeTrainer } from '@tests/helpers/factories';

describe('CapturePokemonUseCase (unit)', () => {
  let trainers: InMemoryTrainerRepository;
  let species: InMemoryPokemonRepository;
  let team: InMemoryTrainerPokemonRepository;
  let api: FakePokeApiGateway;
  let sut: CapturePokemonUseCase;
  let trainerId: string;

  beforeEach(async () => {
    trainers = new InMemoryTrainerRepository();
    species = new InMemoryPokemonRepository();
    team = new InMemoryTrainerPokemonRepository(species);
    api = new FakePokeApiGateway();
    sut = new CapturePokemonUseCase(trainers, species, team, api);
    trainerId = (await makeTrainer(trainers)).id;
  });

  it('captura com nível padrão 1, sem apelido, e salva a espécie no cache', async () => {
    const captured = await sut.execute({ trainerId, pokemonName: 'Pikachu' });

    expect(captured.level).toBe(1);
    expect(captured.nickname).toBeNull();
    expect(captured.pokemon?.name).toBe('pikachu');
    expect(species.items.map((p) => p.id)).toEqual([25]);
  });

  it('usa o nível e o apelido informados (apelido sem espaços nas pontas)', async () => {
    const captured = await sut.execute({
      trainerId,
      pokemonName: 'pikachu',
      level: 12,
      nickname: '  Faísca ',
    });

    expect(captured.level).toBe(12);
    expect(captured.nickname).toBe('Faísca');
  });

  it('reaproveita a espécie do cache sem chamar a PokéAPI de novo', async () => {
    await sut.execute({ trainerId, pokemonName: 'pikachu' });
    await sut.execute({ trainerId, pokemonName: 'pikachu' });
    await sut.execute({ trainerId, pokemonName: '25' });

    expect(api.calls).toEqual(['pikachu']);
    expect(species.items).toHaveLength(1);
    expect(team.items).toHaveLength(3);
  });

  it(`bloqueia a captura do ${MAX_TEAM_SIZE + 1}º Pokémon com ConflictError`, async () => {
    for (let i = 0; i < MAX_TEAM_SIZE; i++) {
      await sut.execute({ trainerId, pokemonName: 'charmander' });
    }

    await expect(
      sut.execute({ trainerId, pokemonName: 'pikachu' }),
    ).rejects.toBeInstanceOf(ConflictError);
    expect(team.items).toHaveLength(MAX_TEAM_SIZE);
  });

  it('lança NotFoundError para treinador inexistente', async () => {
    await expect(
      sut.execute({ trainerId: 'nao-existe', pokemonName: 'pikachu' }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('lança NotFoundError para Pokémon que não existe na PokéAPI', async () => {
    await expect(
      sut.execute({ trainerId, pokemonName: 'agumon' }),
    ).rejects.toBeInstanceOf(NotFoundError);
    expect(team.items).toHaveLength(0);
  });

  it('lança BadRequestError para nome vazio', async () => {
    await expect(
      sut.execute({ trainerId, pokemonName: '   ' }),
    ).rejects.toBeInstanceOf(BadRequestError);
  });
});

describe('GetPokemonUseCase (unit)', () => {
  let species: InMemoryPokemonRepository;
  let api: FakePokeApiGateway;
  let sut: GetPokemonUseCase;

  beforeEach(() => {
    species = new InMemoryPokemonRepository();
    api = new FakePokeApiGateway();
    sut = new GetPokemonUseCase(species, api);
  });

  it('busca na PokéAPI quando não está no cache e NÃO salva', async () => {
    const pokemon = await sut.execute('Charmander');

    expect(pokemon.id).toBe(4);
    expect(api.calls).toEqual(['charmander']);
    expect(species.items).toHaveLength(0);
  });

  it('usa o cache (por nome ou id) sem chamar a PokéAPI', async () => {
    await species.save({
      id: 25,
      name: 'pikachu',
      types: ['electric'],
      sprite: null,
      hp: 35,
      attack: 55,
      defense: 40,
    });

    expect((await sut.execute('PIKACHU')).id).toBe(25);
    expect((await sut.execute('25')).name).toBe('pikachu');
    expect(api.calls).toHaveLength(0);
  });

  it('lança NotFoundError quando a PokéAPI não conhece o Pokémon', async () => {
    await expect(sut.execute('agumon')).rejects.toBeInstanceOf(NotFoundError);
  });

  it('lança BadRequestError para busca vazia', async () => {
    await expect(sut.execute('  ')).rejects.toBeInstanceOf(BadRequestError);
  });
});
