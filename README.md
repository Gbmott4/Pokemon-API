# 🎮 PokéManager API

[![CI](https://github.com/Gbmott4/Pokemon-API/actions/workflows/ci.yml/badge.svg)](https://github.com/Gbmott4/Pokemon-API/actions/workflows/ci.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-multi--stage-2496ED?logo=docker&logoColor=white)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](./LICENSE)

API RESTful para gerenciamento de Pokémon, treinadores e capturas, desenvolvida como projeto final da disciplina **Tópicos Especiais em Engenharia de Software** (UFF).

O projeto aplica **Clean Architecture**, persiste os dados em **PostgreSQL** com **Prisma** (migrations), valida as requisições e o `.env` com **Zod**, consome a **PokéAPI oficial**, tem autenticação **JWT** com **RBAC**, hardening **OWASP**, testes com **Jest + Supertest**, **CI no GitHub Actions** e deploy em **Docker multi-stage** no **Render** com banco no **Neon**.

### 🌐 Produção

- **API:** https://pokemanager-api-6p4p.onrender.com/api/v1
- **Swagger:** https://pokemanager-api-6p4p.onrender.com/api/docs
- **Healthcheck:** https://pokemanager-api-6p4p.onrender.com/health

> No plano gratuito do Render a API "dorme" após 15 minutos sem uso; a primeira requisição pode levar ~1 minuto para acordar.

### Funcionalidades

- **Autenticação:** cadastro com senha criptografada (bcrypt), login com JWT (15 min) + refresh token (7 dias) com rotação, logout com revogação do token e perfil do usuário logado.
- **Autorização (RBAC):** papéis `TRAINER`, `GYM_LEADER` e `ADMIN`; troca de papel só por GYM_LEADER ou ADMIN.
- **Consulta de espécies:** busca qualquer Pokémon real pelo id ou pelo nome. Primeiro no cache local e, se não encontrar, na [PokéAPI](https://pokeapi.co).
- **Minha equipe:** o treinador logado captura (com nível e apelido opcionais) e solta os próprios Pokémon, com limite de **6 Pokémon** por equipe.
- **Pokémon dos treinadores:** listagem de todos os Pokémon capturados (com o nome do treinador) e alteração de nível e apelido pelo dono.
- **Hardening:** Helmet, CORS com whitelist, rate limit (global e de login), limite de 10 kb no body, sanitização contra XSS e `.env` validado com Zod no boot.

---

## 🚀 Entrega 4: Docker, Testes, CI/CD e Cloud Deploy

| Requisito | Onde está |
| --- | --- |
| Dockerfile multi-stage | `Dockerfile` (deps → builder → runner; imagem final sem devDependencies, sem código TS e com usuário `node`, não-root) |
| `docker compose up` sobe API + PostgreSQL | `docker-compose.yml` (a API aplica as migrations sozinha ao subir) |
| Testes unitários dos casos de uso com repositórios in-memory | `tests/unit/` (ex.: limite de 6 Pokémon, rotação do refresh token, regras de RBAC) |
| Testes de integração/E2E com Supertest | `tests/integration/` (Register, Login, Catch, List, Release, RBAC, segurança), banco de testes real e PokéAPI simulada com **nock** |
| CI com lint, typecheck e testes a cada push/PR | `.github/workflows/ci.yml` (PostgreSQL temporário + cobertura ≥ 80% + build) |
| Deploy em nuvem | API no **Render** (Docker) e banco no **Neon** (PostgreSQL) |
| Swagger em produção | `/api/docs` com servidor relativo (o "Try it out" funciona em qualquer domínio) |

Extras: logs estruturados com **pino** (senha e tokens mascarados), `/health` que testa o banco, *graceful shutdown* (SIGTERM/SIGINT) e migrations do Prisma.

---

## 🔑 Entrega 3: Autenticação JWT, Autorização RBAC e Hardening OWASP

| Requisito | Onde está |
| --- | --- |
| `POST /api/v1/auth/register` com senha criptografada | `RegisterTrainerUseCase` + `BcryptHashProvider` (interface `IHashProvider` no domínio) |
| `POST /api/v1/auth/login` emitindo JWT e refresh token | `AuthenticateTrainerUseCase` + `IssueTokensService` + `JwtTokenProvider` + tabela `refresh_tokens` |
| `POST /api/v1/me/team/catch` (id do treinador vem do JWT) | `me-routes.ts` + `CapturePokemonUseCase` |
| `DELETE /api/v1/me/team/:captureId` (só o dono solta) | `ReleasePokemonUseCase` (403 se o Pokémon não for seu) |
| `PATCH /api/v1/trainers/:id/role` protegido por RBAC | `ensureRole(['GYM_LEADER', 'ADMIN'])` + `UpdateTrainerRoleUseCase` |
| Middleware JWT com `Authorization: Bearer <token>` | `middlewares/ensure-authenticated.ts` (checa blacklist, assinatura e expiração) |
| Helmet, CORS e Rate Limiter | `http/config/helmet-options.ts`, `http/config/cors-options.ts`, `middlewares/rate-limiter.ts` |
| Hash de senha e dados sensíveis nunca no JSON | `presenters/trainer-presenter.ts` (sem senha; e-mail só para o próprio treinador) |
| `.env` validado com Zod no startup | `infrastructure/config/env.ts` (Fail-Fast com `process.exit(1)`) |

Extras: `POST /auth/refresh-token` (rotação), `POST /auth/logout` (blacklist), `GET /auth/me`, `GET /me/team`, sanitização anti-XSS, limite de 10 kb no body e seed do primeiro ADMIN.

### Regras de acesso

| Rota | Quem pode |
| --- | --- |
| `GET /pokemons/:idOrName`, `GET /trainer-pokemons`, `GET /trainers/:id`, `GET /trainers/:trainerId/team` | Qualquer um (públicas) |
| `PUT /trainers/:id`, `DELETE /trainers/:id` | O próprio treinador ou ADMIN |
| `/me/...`, `PATCH /trainer-pokemons/:id`, `POST /auth/logout`, `GET /auth/me` | Treinador logado (só nos próprios dados) |
| `PATCH /trainers/:id/role` | GYM_LEADER ou ADMIN. Só ADMIN concede/retira ADMIN; ninguém altera o próprio papel |

---

## ✅ Entrega 2: Persistência Relacional, Validação Zod e Integração PokéAPI

> **Observação:** depois da Entrega 2 o modelo de dados foi reestruturado (veja [Banco de Dados](#️-banco-de-dados)). A pesquisa da Pokédex agora é feita por `GET /api/v1/pokemons/:idOrName`, e as capturas ficam na tabela `trainer_pokemons`. A tabela abaixo descreve a entrega como foi avaliada.

| Requisito | Onde está |
| --- | --- |
| `GET /api/v1/pokedex/search?name=pikachu` retornando DTO formatado | `PokedexController` + `SearchPokemonUseCase` → `PokemonApiDTO` |
| `POST /api/v1/trainers` (cadastro no banco) | `TrainerController` + `CreateTrainerUseCase` + `PrismaTrainerRepository` |
| `POST /api/v1/trainers/:trainerId/captures` (PokéAPI + limite de 6 + salvar) | `CapturePokemonUseCase` |
| `GET /api/v1/trainers/:trainerId/team` | `GetTrainerTeamController` + `GetTrainerTeamUseCase` |
| `PrismaPokemonRepository` substituindo o InMemory sem alterar o domínio | `infrastructure/database/prisma/PrismaPokemonRepository.ts`, injetado em `main/factories/makePokemonController.ts` |
| Interface `IPokeApiGateway` + implementação com Fetch em `infrastructure/providers/` | `domain/gateways/IPokeApiGateway.ts` e `infrastructure/providers/PokeApiGateway.ts` |
| Validação de payload com Zod em todas as requisições | `infrastructure/http/schemas/` + middleware `validate-request.ts` |
| Middleware global de erros (`AppError`) e exceções customizadas do domínio | `infrastructure/http/middlewares/error-handler.ts` e `domain/errors/` |

---

## 🏛️ Arquitetura do Projeto

O projeto segue a **Clean Architecture**: as regras de negócio ficam no centro e não dependem de Express, banco de dados ou APIs externas. As dependências sempre apontam para dentro.

```text
src/
├── domain/                  # [Camada 1] Núcleo: regras de negócio puras
│   ├── entities/            # Pokemon (espécie), Trainer e TrainerPokemon (Pokémon do treinador)
│   ├── errors/              # AppError e exceções do domínio (NotFound, Conflict, BadRequest...)
│   ├── gateways/            # Interface IPokeApiGateway (contrato da API externa)
│   ├── providers/           # IHashProvider (senha) e ITokenProvider (JWT)
│   └── repositories/        # IPokemonRepository, ITrainerRepository, ITrainerPokemonRepository, ITokenRepository
│
├── application/             # [Camada 2] Casos de uso
│   ├── dtos/                # Formato dos dados de entrada/saída
│   └── use-cases/           # Uma classe por ação: CapturePokemon, GetPokemon, UpdateTrainerPokemon...
│
├── infrastructure/          # [Camada 3] Detalhes externos
│   ├── config/              # env.ts: validação do .env com Zod (Fail-Fast)
│   ├── observability/       # logger.ts: logs estruturados com pino
│   ├── database/
│   │   ├── in-memory/       # Repositórios em memória (Pokemon, TrainerPokemon, Trainer, Token) para testes
│   │   └── prisma/          # PrismaPokemonRepository, PrismaTrainerRepository,
│   │                        # PrismaTrainerPokemonRepository, PrismaTokenRepository, client e tradutor de erros
│   ├── providers/           # PokeApiGateway (fetch), BcryptHashProvider, JwtTokenProvider
│   └── http/
│       ├── controllers/     # Recebem a requisição, chamam o caso de uso e respondem
│       ├── presenters/      # Formatam a resposta JSON (sem dados sensíveis do treinador)
│       ├── config/          # helmet-options e cors-options
│       ├── middlewares/     # ensure-authenticated, ensure-role, rate-limiter, sanitize-request,
│       │                    # validate-request (Zod) e error-handler global
│       ├── routes/          # Rotas e anotações do Swagger
│       └── schemas/         # Schemas Zod de validação
│
└── main/                    # [Camada 4] Composição e inicialização
    ├── config/              # Geração e configuração do Swagger
    ├── factories/           # Montam as dependências (repositório → caso de uso → controller)
    ├── app.ts               # Monta o Express (middlewares e rotas), sem abrir porta
    ├── server.ts            # Sobe o servidor e faz o graceful shutdown
    └── seed.ts              # Cria o primeiro ADMIN

tests/
├── unit/                    # Casos de uso e domínio com repositórios em memória (sem banco)
├── integration/             # Supertest + PostgreSQL de testes + nock (PokéAPI simulada)
├── fakes/                   # FakeHashProvider, FakeTokenProvider, FakePokeApiGateway
└── helpers/                 # reset do banco, login, mocks da PokéAPI
```

### Fluxo de uma requisição

```text
Cliente HTTP
    ↓
Rota (Express) → validateRequest (Zod)
    ↓
Controller
    ↓
Caso de uso  ──→  IPokeApiGateway  ←── PokeApiGateway (pokeapi.co)
    ↓
Interface do repositório  ←── PrismaPokemonRepository (PostgreSQL)
```

Como os casos de uso dependem apenas de **interfaces**, é possível trocar os repositórios Prisma pelos in-memory (por exemplo, nos testes) sem alterar a camada de domínio nem as regras de negócio. As **factories** em `main/` decidem qual implementação concreta é injetada.

### Exemplo: captura de um Pokémon

1. `POST /api/v1/me/team/catch` com `Authorization: Bearer <token>` e `{ "pokemonName": "pikachu", "level": 5, "nickname": "Faísca" }` (`level` e `nickname` são opcionais)
2. O `ensureAuthenticated` valida o token e coloca o id do treinador em `req.user`; o Zod valida o nome, o nível (1 a 100) e o apelido (até 20 caracteres).
3. O `CapturePokemonUseCase`:
   - verifica se o treinador existe (`404` se não existir);
   - verifica se a equipe já tem 6 Pokémon (`409` se tiver);
   - procura a espécie no cache local (`pokemons`); se não estiver lá, busca na PokéAPI (`404` se não existir) e salva no cache;
   - cria o registro em `trainer_pokemons` com o nível e o apelido.

### Tratamento de erros

Um middleware global (`error-handler.ts`) padroniza todas as respostas de erro:

| Origem | Resposta |
| --- | --- |
| Validação do Zod | `400` com a lista de campos inválidos em `details` |
| Prisma: registro duplicado (P2002) | `409` |
| Prisma: registro não encontrado (P2025) | `404` |
| Prisma: referência inválida (P2003) | `409` |
| Exceções do domínio (`NotFoundError` 404, `ConflictError` 409, `BadRequestError` 400, `UnauthorizedError` 401, `ForbiddenError` 403) | Status definido na própria exceção (todas estendem `AppError`) |
| Qualquer outro erro | `500` genérico, sem expor detalhes internos |

```json
{
  "status": "error",
  "statusCode": 404,
  "message": "Pokémon não encontrado no catálogo."
}
```

---

## 🗄️ Banco de Dados

PostgreSQL 16, acessado via Prisma (`prisma/schema.prisma`). O schema evolui por **migrations** versionadas em `prisma/migrations/`.

```text
trainers 1 ──── N trainer_pokemons N ──── 1 pokemons
   1
   └──── N refresh_tokens
```

- **pokemons:** cache das **espécies** vindas da PokéAPI (id da PokéAPI, name, types, sprite, hp, attack, defense). Só guarda espécies que já foram capturadas por algum treinador.
- **trainers:** treinadores, que são os usuários do sistema (UUID gerado pelo banco, e-mail único, `password` com hash bcrypt e `role` do enum `Role`: TRAINER, GYM_LEADER ou ADMIN).
- **refresh_tokens:** refresh token ativo de cada treinador, com data de expiração (apagado em cascata com o treinador).
- **trainer_pokemons:** os Pokémon de cada treinador (entidade associativa): referência ao treinador e à espécie, `nickname` (opcional), `level` (1 a 100, padrão 1) e `captured_at`. Excluir um treinador apaga os Pokémon dele em cascata; a espécie continua no cache.

---

## 🛠️ Tecnologias Utilizadas

- **Runtime:** Node.js 22 + TypeScript (build com `tsc` + `tsc-alias`)
- **Framework web:** Express 5
- **Banco de dados:** PostgreSQL 16 + Prisma ORM (migrations)
- **Validação:** Zod (payloads e variáveis de ambiente)
- **Segurança:** bcryptjs, jsonwebtoken, Helmet, CORS e express-rate-limit
- **API externa:** PokéAPI
- **Documentação:** OpenAPI 3.0, swagger-autogen e Swagger UI
- **Testes:** Jest, ts-jest, Supertest e nock
- **Observabilidade:** pino e pino-http (logs JSON), healthcheck `/health`
- **Infraestrutura:** Docker multi-stage, Docker Compose (API + PostgreSQL + Adminer)
- **CI/CD:** GitHub Actions; deploy no Render com banco no Neon
- **Qualidade:** ESLint e Prettier

---

## 🚀 Como Executar

### Variáveis de ambiente

Copie o `.env.example` para `.env` e preencha. A API **não sobe** se alguma variável obrigatória estiver faltando ou inválida.

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `DATABASE_URL` | Sim | URL do PostgreSQL |
| `JWT_SECRET` | Sim | Segredo do JWT, mínimo 32 caracteres. Gere com `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `JWT_EXPIRES_IN` | Não (padrão `15m`) | Validade do access token |
| `REFRESH_TOKEN_EXPIRES_IN_DAYS` | Não (padrão `7`) | Validade do refresh token |
| `FRONTEND_URL` | Não (padrão `http://localhost:3000`) | Origens liberadas no CORS, separadas por vírgula |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Só para o seed | Dados do primeiro ADMIN |
| `PORT`, `NODE_ENV`, `POSTGRES_*` | — | Porta, ambiente e credenciais do banco no Docker |

### Opção 1: Docker (recomendado)

```bash
# 1. Clonar o repositório
git clone https://github.com/Gbmott4/Pokemon-API
cd Pokemon-API

# 2. Criar o .env a partir do exemplo e preencher
cp .env.example .env

# 3. Subir API + banco + Adminer (a API aplica as migrations sozinha)
docker compose up --build

# 4. (Opcional) criar o primeiro ADMIN
docker compose exec app npm run db:seed:prod
```

### Opção 2: Local (Node.js 22)

Com o banco rodando (`docker compose up -d db adminer`) e o `.env` configurado:

```bash
npm install
npm run db:deploy   # aplica as migrations
npm run db:seed     # cria o ADMIN do .env
npm run dev         # gera o Swagger e sobe com hot reload (npm start faz o mesmo)
```

### Scripts úteis

| Script | O que faz |
| --- | --- |
| `npm run dev` | Desenvolvimento com hot reload |
| `npm run build` / `npm run start:prod` | Compila para `dist/` e roda a versão compilada |
| `npm run db:migrate` | Cria uma migration nova a partir do schema (desenvolvimento) |
| `npm run db:deploy` | Aplica as migrations pendentes |
| `npm run lint` / `npm run typecheck` | ESLint (zero warnings) e checagem de tipos |
| `npm test` | Todos os testes (unitários + integração) |
| `npm run test:unit` | Só os unitários (sem banco, milissegundos) |
| `npm run test:integration` | Só os de integração (precisa do `.env.test`) |
| `npm run test:coverage` | Testes com relatório de cobertura em `coverage/` |

### Endereços

- 🚀 **API:** `http://localhost:3333/api/v1`
- 📖 **Swagger UI:** `http://localhost:3333/api/docs`
- 🐘 **Adminer (visualizar o banco):** `http://localhost:8080` (servidor `db`)

---

## 🧪 Testes

A suíte segue a pirâmide de testes:

- **Unitários (`tests/unit`):** casos de uso e entidades com repositórios em memória e *fakes* (`FakeHashProvider`, `FakeTokenProvider`, `FakePokeApiGateway`). Não usam banco nem rede.
- **Integração (`tests/integration`):** a API inteira com Supertest, um PostgreSQL de testes real e a PokéAPI simulada com nock (os testes nunca dependem da internet).

Para rodar os de integração localmente, crie o `.env.test` a partir do `.env.test.example` (mesmas credenciais do `.env`, banco `pokemon_manager_test`). **Esse banco é apagado e recriado a cada execução**; por segurança, os testes se recusam a rodar se o nome do banco não tiver `test`.

```bash
npm test                 # tudo
npm run test:unit        # só unitários
npm run test:coverage    # com cobertura (mínimo de 80% em domínio e casos de uso)
```

No GitHub Actions o mesmo fluxo roda a cada push e Pull Request, com um PostgreSQL temporário.

---

## ☁️ Deploy (Render + Neon)

1. **Banco no Neon:** crie um projeto em [neon.tech](https://neon.tech) e copie a *connection string* **direta** (sem `-pooler` no host, com `?sslmode=require`), que é a que o `prisma migrate deploy` aceita.
2. **API no Render:** *New → Web Service*, conecte o repositório, ambiente **Docker**, branch `main`, plano Free e *Health Check Path* `/health`.
3. **Variáveis de ambiente no Render:** `NODE_ENV=production`, `DATABASE_URL` (a do Neon), `JWT_SECRET` (novo, ≥ 32 caracteres), `FRONTEND_URL` e, se quiser, `JWT_EXPIRES_IN` e `REFRESH_TOKEN_EXPIRES_IN_DAYS`. O `PORT` é definido pelo próprio Render.
4. A cada deploy, o container roda `prisma migrate deploy` e sobe a API. O primeiro ADMIN pode ser criado rodando `npm run db:seed` no seu computador com a `DATABASE_URL` do Neon.

---

## 📖 Endpoints

Todos os endpoints começam com `/api/v1`. A documentação interativa completa fica em `/api/docs`.

🔒 = exige `Authorization: Bearer <token>` (no Swagger, use o botão **Authorize**). Fora do `/api/v1` existe só o `GET /health`, que verifica a API e o banco.

### Autenticação

| Método | Endpoint | Descrição | Sucesso |
| --- | --- | --- | --- |
| POST | `/auth/register` | Cadastra um treinador (papel TRAINER) | `201` |
| POST | `/auth/login` | Devolve `token` (JWT) e `refreshToken` | `200` |
| POST | `/auth/refresh-token` | Troca o refresh token por um par novo | `200` |
| POST | `/auth/logout` 🔒 | Revoga o token atual e apaga o refresh token | `200` |
| GET | `/auth/me` 🔒 | Perfil do treinador logado | `200` |

### Minha equipe

| Método | Endpoint | Descrição | Sucesso |
| --- | --- | --- | --- |
| GET | `/me/team` 🔒 | Lista a minha equipe | `200` |
| POST | `/me/team/catch` 🔒 | Captura um Pokémon (`level` e `nickname` opcionais) | `201` |
| DELETE | `/me/team/:captureId` 🔒 | Solta um Pokémon meu | `204` |

### Pokémon (espécies)

| Método | Endpoint | Descrição | Sucesso |
| --- | --- | --- | --- |
| GET | `/pokemons/:idOrName` | Consulta uma espécie pelo id ou nome (cache local → PokéAPI) | `200` |

### Treinadores

| Método | Endpoint | Descrição | Sucesso |
| --- | --- | --- | --- |
| GET | `/trainers/:id` | Busca um treinador (sem e-mail) | `200` |
| PUT | `/trainers/:id` 🔒 | Atualiza nome, e-mail e cidade (próprio ou ADMIN) | `200` |
| DELETE | `/trainers/:id` 🔒 | Exclui o treinador e os Pokémon dele (próprio ou ADMIN) | `204` |
| PATCH | `/trainers/:id/role` 🔒 | Altera o papel (GYM_LEADER ou ADMIN) | `200` |
| GET | `/trainers/:trainerId/team` | Equipe de qualquer treinador | `200` |

### Pokémon dos treinadores

| Método | Endpoint | Descrição | Sucesso |
| --- | --- | --- | --- |
| GET | `/trainer-pokemons` | Lista todos os Pokémon capturados, com o nome do treinador | `200` |
| PATCH | `/trainer-pokemons/:id` 🔒 | Altera nível e/ou apelido (só o dono; `nickname: null` remove) | `200` |

### Respostas de segurança

| Status | Quando |
| --- | --- |
| `401` | Sem token, token inválido/expirado, sessão encerrada (logout) ou credenciais erradas |
| `403` | Logado, mas sem permissão (papel insuficiente ou recurso de outro treinador) |
| `413` | Body maior que 10 kb |
| `429` | Rate limit: 100 req/15 min por IP na API, 5 tentativas/5 min no login e no refresh |

---

## 🧪 Exemplos de Requisições

### Cadastrar, fazer login e capturar

```bash
# Cadastro
curl -X POST http://localhost:3333/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name": "Ash Ketchum", "email": "ash@example.com", "city": "Pallet", "password": "pikachu123"}'

# Login: guarde o "token" e o "refreshToken" da resposta
curl -X POST http://localhost:3333/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "ash@example.com", "password": "pikachu123"}'

# Captura (troque <TOKEN> pelo token do login)
curl -X POST http://localhost:3333/api/v1/me/team/catch \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"pokemonName": "pikachu", "level": 5, "nickname": "Faísca"}'

# Minha equipe
curl http://localhost:3333/api/v1/me/team -H "Authorization: Bearer <TOKEN>"
```

### Renovar os tokens e sair

```bash
curl -X POST http://localhost:3333/api/v1/auth/refresh-token \
  -H "Content-Type: application/json" \
  -d '{"refreshToken": "<REFRESH_TOKEN>"}'

curl -X POST http://localhost:3333/api/v1/auth/logout -H "Authorization: Bearer <TOKEN>"
```

### Promover um treinador (logado como ADMIN ou GYM_LEADER)

```bash
curl -X PATCH http://localhost:3333/api/v1/trainers/<ID>/role \
  -H "Authorization: Bearer <TOKEN_DO_ADMIN>" \
  -H "Content-Type: application/json" \
  -d '{"role": "GYM_LEADER"}'
```

### Consultas públicas

```bash
curl http://localhost:3333/api/v1/pokemons/bulbasaur
curl http://localhost:3333/api/v1/trainer-pokemons
```

---

## 📄 Licença

Distribuído sob a licença ISC. Veja o arquivo [LICENSE](./LICENSE).

---

## 👤 Autor

Desenvolvido por **Gabriel Neves Motta Oliveira**, estudante de Ciência da Computação.
