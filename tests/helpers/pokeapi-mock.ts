import nock from 'nock';

const POKEAPI = 'https://pokeapi.co';

const stat = (name: string, base: number) => ({
  base_stat: base,
  stat: { name },
});

/** Resposta no formato real da PokéAPI (só os campos que o gateway lê). */
export function pokeApiBody(id: number, name: string, type: string) {
  return {
    id,
    name,
    sprites: { front_default: `https://img/${id}.png`, other: {} },
    types: [{ type: { name: type } }],
    stats: [stat('hp', 35), stat('attack', 55), stat('defense', 40)],
  };
}

/** Intercepta UMA chamada à PokéAPI para o Pokémon informado. */
export function mockPokeApi(id: number, name: string, type: string) {
  return nock(POKEAPI)
    .get(`/api/v2/pokemon/${name}`)
    .reply(200, pokeApiBody(id, name, type));
}

export function mockPokeApiNotFound(name: string) {
  return nock(POKEAPI).get(`/api/v2/pokemon/${name}`).reply(404, 'Not Found');
}

/** Nenhuma chamada real para a internet; só o servidor local do Supertest. */
export function blockExternalNetwork() {
  nock.disableNetConnect();
  nock.enableNetConnect(/(127\.0\.0\.1|localhost)/);
}
