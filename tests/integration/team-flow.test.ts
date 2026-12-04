import nock from 'nock';
import { prisma } from '../../src/infrastructure/database/prisma/client';
import { resetDatabase } from '../helpers/reset-db';
import { api, bearer, registerAndLogin } from '../helpers/http';
import {
  blockExternalNetwork,
  mockPokeApi,
  mockPokeApiNotFound,
} from '../helpers/pokeapi-mock';

describe('Equipe do treinador: catch, list, release (integration)', () => {
  let ash: Awaited<ReturnType<typeof registerAndLogin>>;
  let misty: Awaited<ReturnType<typeof registerAndLogin>>;

  beforeAll(blockExternalNetwork);

  beforeEach(async () => {
    nock.cleanAll();
    await resetDatabase();
    ash = await registerAndLogin('Ash', 'ash@kanto.com');
    misty = await registerAndLogin('Misty', 'misty@kanto.com');
  });

  afterAll(async () => {
    nock.cleanAll();
    nock.enableNetConnect();
    await resetDatabase();
    await prisma.$disconnect();
  });

  const catchPokemon = (token: string, body: object) =>
    api().post('/api/v1/me/team/catch').set(bearer(token)).send(body);

  it('captura sem token → 401', async () => {
    const response = await api()
      .post('/api/v1/me/team/catch')
      .send({ pokemonName: 'pikachu' });

    expect(response.status).toBe(401);
  });

  it('captura usando o id do JWT, salva a espécie no cache e lista a equipe', async () => {
    const pokeApi = mockPokeApi(25, 'pikachu', 'electric');

    const caught = await catchPokemon(ash.token, {
      pokemonName: 'Pikachu',
      level: 5,
      nickname: 'Faísca',
    });

    expect(caught.status).toBe(201);
    expect(caught.body.data).toMatchObject({
      nickname: 'Faísca',
      level: 5,
      pokemon: { id: 25, name: 'pikachu', types: ['electric'] },
    });
    expect(pokeApi.isDone()).toBe(true);

    // Segunda captura da mesma espécie: vem do cache (sem chamar a PokéAPI)
    const again = await catchPokemon(ash.token, { pokemonName: 'pikachu' });
    expect(again.status).toBe(201);
    expect(again.body.data.level).toBe(1);
    expect(await prisma.pokemons.count()).toBe(1);

    const team = await api().get('/api/v1/me/team').set(bearer(ash.token));
    expect(team.status).toBe(200);
    expect(team.body.total).toBe(2);
    expect(team.body.trainerId).toBe(ash.id);

    // Listagem pública: treinador só com o nome
    const all = await api().get('/api/v1/trainer-pokemons');
    expect(all.status).toBe(200);
    expect(all.body.data[0].trainer).toEqual({ name: 'Ash' });
  });

  it('Pokémon inexistente na PokéAPI → 404', async () => {
    mockPokeApiNotFound('agumon');

    const response = await catchPokemon(ash.token, { pokemonName: 'agumon' });

    expect(response.status).toBe(404);
  });

  it('bloqueia o 7º Pokémon da equipe → 409', async () => {
    mockPokeApi(4, 'charmander', 'fire');

    for (let i = 0; i < 6; i++) {
      const ok = await catchPokemon(ash.token, { pokemonName: 'charmander' });
      expect(ok.status).toBe(201);
    }

    const seventh = await catchPokemon(ash.token, {
      pokemonName: 'charmander',
    });
    expect(seventh.status).toBe(409);
  });

  it('só o dono solta (403 para outro, 204 para o dono) e altera o Pokémon', async () => {
    mockPokeApi(25, 'pikachu', 'electric');
    const caught = await catchPokemon(ash.token, { pokemonName: 'pikachu' });
    const captureId = caught.body.data.id;

    const patchByMisty = await api()
      .patch(`/api/v1/trainer-pokemons/${captureId}`)
      .set(bearer(misty.token))
      .send({ level: 99 });
    expect(patchByMisty.status).toBe(403);

    const patchByAsh = await api()
      .patch(`/api/v1/trainer-pokemons/${captureId}`)
      .set(bearer(ash.token))
      .send({ level: 20, nickname: 'Raio' });
    expect(patchByAsh.status).toBe(200);
    expect(patchByAsh.body.data).toMatchObject({ level: 20, nickname: 'Raio' });

    const releaseByMisty = await api()
      .delete(`/api/v1/me/team/${captureId}`)
      .set(bearer(misty.token));
    expect(releaseByMisty.status).toBe(403);

    const releaseByAsh = await api()
      .delete(`/api/v1/me/team/${captureId}`)
      .set(bearer(ash.token));
    expect(releaseByAsh.status).toBe(204);

    const again = await api()
      .delete(`/api/v1/me/team/${captureId}`)
      .set(bearer(ash.token));
    expect(again.status).toBe(404);
  });

  it('consulta de espécie usa o cache e depois a PokéAPI', async () => {
    mockPokeApi(25, 'pikachu', 'electric');
    await catchPokemon(ash.token, { pokemonName: 'pikachu' });

    const cached = await api().get('/api/v1/pokemons/25');
    expect(cached.status).toBe(200);
    expect(cached.body.name).toBe('pikachu');

    const fromApi = mockPokeApi(1, 'bulbasaur', 'grass');
    const external = await api().get('/api/v1/pokemons/bulbasaur');
    expect(external.status).toBe(200);
    expect(fromApi.isDone()).toBe(true);
    // Só espécies capturadas ficam no banco
    expect(await prisma.pokemons.count()).toBe(1);
  });
});
