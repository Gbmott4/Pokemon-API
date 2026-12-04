import path from 'path';
import swaggerAutogen from 'swagger-autogen';

const doc = {
  info: {
    version: '3.0.0',
    title: 'PokéManager API',
    description:
      'API para gerenciamento de treinadores e dos seus Pokémon, integrada à PokéAPI oficial.',
  },
  servers: [{ url: '/', description: 'Servidor atual' }],
  consumes: ['application/json'],
  produces: ['application/json'],
  tags: [
    {
      name: 'Auth',
      description:
        'Cadastro, login (JWT + refresh token), renovação, logout e perfil',
    },
    {
      name: 'Me',
      description: 'Rotas do treinador logado (o id vem do token JWT)',
    },
    {
      name: 'Health',
      description: 'Healthcheck usado pelo deploy',
    },
    {
      name: 'Pokemons',
      description:
        'Consulta de espécies (cache local de espécies capturadas + PokéAPI)',
    },
    {
      name: 'Trainers',
      description: 'Consulta, edição e papéis (RBAC) dos treinadores',
    },
    {
      name: 'Trainer Pokémon',
      description:
        'Pokémon dos treinadores: captura, equipe, listagem e atualização de nível/apelido',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description:
          'Cole o token retornado em POST /auth/login (sem a palavra Bearer)',
      },
    },
  },
  definitions: {
    RegisterDto: {
      $name: 'Ash Ketchum',
      $email: 'ash@example.com',
      $city: 'Pallet',
      $password: 'pikachu123',
    },
    LoginDto: {
      $email: 'ash@example.com',
      $password: 'pikachu123',
    },
    RefreshTokenDto: {
      $refreshToken: '1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed',
    },
    UpdateTrainerDto: {
      $name: 'Ash Ketchum',
      $email: 'ash@example.com',
      $city: 'Viridian',
    },
    UpdateRoleDto: {
      $role: 'GYM_LEADER',
    },
    TrainerPublic: {
      id: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
      name: 'Ash Ketchum',
      city: 'Pallet',
      role: 'TRAINER',
      createdAt: '2026-12-03T14:00:00.000Z',
    },
    TrainerPrivate: {
      id: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
      name: 'Ash Ketchum',
      email: 'ash@example.com',
      city: 'Pallet',
      role: 'TRAINER',
      createdAt: '2026-12-03T14:00:00.000Z',
    },
    RegisterResponse: {
      message: 'Treinador cadastrado com sucesso!',
      data: { $ref: '#/definitions/TrainerPrivate' },
    },
    LoginResponse: {
      data: {
        trainer: { $ref: '#/definitions/TrainerPrivate' },
        token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        refreshToken: '1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed',
      },
    },
    TokensResponse: {
      data: {
        token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        refreshToken: '6ec0bd7f-11c0-43da-975e-2a8ad9ebae0b',
      },
    },
    TrainerPublicResponse: {
      data: { $ref: '#/definitions/TrainerPublic' },
    },
    TrainerPrivateResponse: {
      data: { $ref: '#/definitions/TrainerPrivate' },
    },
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

// Apontar para o app.ts faz o swagger-autogen seguir os app.use() e
// documentar todas as rotas já com os prefixos corretos (/api/v1/...).
// O caminho precisa usar "/": no Windows o path.resolve usa barra invertida
// e o swagger-autogen deixa de seguir os imports do app.ts.
const endpointsFiles = [
  path.resolve(__dirname, '../app.ts').split(path.sep).join('/'),
];

swaggerAutogen({ openapi: '3.0.0' })(outputFile, endpointsFiles, doc);
