import path from 'path';
import swaggerAutogen from 'swagger-autogen';

const doc = {
  info: {
    version: '2.1.0',
    title: 'PokéManager API',
    description:
      'API para gerenciamento de treinadores e dos seus Pokémon, integrada à PokéAPI oficial.',
  },
  host: 'localhost:3333',
  basePath: '/',
  schemes: ['http'],
  consumes: ['application/json'],
  produces: ['application/json'],
  tags: [
    {
      name: 'Pokemons',
      description:
        'Consulta de espécies (cache local de espécies capturadas + PokéAPI)',
    },
    {
      name: 'Trainers',
      description: 'Cadastro de treinadores',
    },
    {
      name: 'Trainer Pokémon',
      description:
        'Pokémon dos treinadores: captura, equipe, listagem e atualização de nível/apelido',
    },
  ],
  definitions: {
    Pokemon: {
      id: 25,
      name: 'pikachu',
      types: ['electric'],
      sprite:
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png',
      hp: 35,
      attack: 55,
      defense: 40,
    },
    TrainerPokemon: {
      id: '7c9e6679-7425-40de-944b-e07fc1f90ae7',
      nickname: 'Faísca',
      level: 12,
      capturedAt: '2026-12-03T03:00:00.000Z',
      pokemon: { $ref: '#/definitions/Pokemon' },
    },
    TrainerPokemonWithTrainer: {
      id: '7c9e6679-7425-40de-944b-e07fc1f90ae7',
      nickname: 'Faísca',
      level: 12,
      capturedAt: '2026-12-03T03:00:00.000Z',
      pokemon: { $ref: '#/definitions/Pokemon' },
      trainer: { name: 'Ash Ketchum' },
    },
    CapturePokemonDto: {
      $pokemonName: 'pikachu',
      level: 5,
      nickname: 'Faísca',
    },
    UpdateTrainerPokemonDto: {
      level: 15,
      nickname: 'Faísca',
    },
    CaptureResponse: {
      message: 'Pokémon capturado com sucesso!',
      data: { $ref: '#/definitions/TrainerPokemon' },
    },
    TeamResponse: {
      trainerId: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
      total: 1,
      team: [{ $ref: '#/definitions/TrainerPokemon' }],
    },
    TrainerPokemonListResponse: {
      total: 1,
      data: [{ $ref: '#/definitions/TrainerPokemonWithTrainer' }],
    },
    UpdateTrainerPokemonResponse: {
      message: 'Pokémon atualizado com sucesso!',
      data: { $ref: '#/definitions/TrainerPokemonWithTrainer' },
    },
    ErrorResponse: {
      status: 'error',
      statusCode: 404,
      message: 'Pokémon não encontrado na PokéAPI.',
    },
  },
};

const outputFile = path.resolve(__dirname, 'swagger-output.json');

// Apontar para o server.ts faz o swagger-autogen seguir os app.use() e
// documentar todas as rotas já com os prefixos corretos (/api/v1/...).
// O caminho precisa usar "/": no Windows o path.resolve usa barra invertida
// e o swagger-autogen deixa de seguir os imports do server.ts.
const endpointsFiles = [
  path.resolve(__dirname, '../server.ts').split(path.sep).join('/'),
];

swaggerAutogen({ openapi: '3.0.0' })(outputFile, endpointsFiles, doc);
