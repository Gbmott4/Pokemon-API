# 🎮 PokéManager API

API RESTful para gerenciamento de Pokémon, treinadores e capturas, desenvolvida na disciplina de **Desenvolvimento de APIs Modernas**.

O projeto aplica **Clean Architecture**, persiste os dados em **PostgreSQL** com **Prisma**, valida as requisições com **Zod**, consome a **PokéAPI oficial** e documenta todos os endpoints com **Swagger/OpenAPI**. Tudo sobe com **Docker Compose**.

### Funcionalidades

- **Consulta de espécies:** busca qualquer Pokémon real pelo id ou pelo nome. Primeiro no cache local e, se não encontrar, na [PokéAPI](https://pokeapi.co).
- **Treinadores:** cadastro, busca, atualização e exclusão (e-mail único).
- **Capturas:** um treinador captura um Pokémon, informando opcionalmente o nível (padrão 1) e um apelido, com limite de **6 Pokémon** por equipe, como nos jogos.
- **Pokémon dos treinadores:** listagem de todos os Pokémon capturados (com o nome do treinador) e alteração de nível e apelido.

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
│   └── repositories/        # IPokemonRepository, ITrainerRepository, ITrainerPokemonRepository
│
├── application/             # [Camada 2] Casos de uso
│   ├── dtos/                # Formato dos dados de entrada/saída
│   └── use-cases/           # Uma classe por ação: CapturePokemon, GetPokemon, UpdateTrainerPokemon...
│
├── infrastructure/          # [Camada 3] Detalhes externos
│   ├── database/
│   │   ├── in-memory/       # InMemoryPokemonRepository e InMemoryTrainerPokemonRepository (testes)
│   │   └── prisma/          # PrismaPokemonRepository, PrismaTrainerRepository,
│   │                        # PrismaTrainerPokemonRepository, Prisma Client e tradutor de erros
│   ├── providers/           # PokeApiGateway: chama a PokéAPI com fetch
│   └── http/
│       ├── controllers/     # Recebem a requisição, chamam o caso de uso e respondem
│       ├── presenters/      # Formatam a resposta JSON (sem dados sensíveis do treinador)
│       ├── middlewares/     # validate-request (Zod) e error-handler global
│       ├── routes/          # Rotas e anotações do Swagger
│       └── schemas/         # Schemas Zod de validação
│
└── main/                    # [Camada 4] Composição e inicialização
    ├── config/              # Geração e configuração do Swagger
    ├── factories/           # Montam as dependências (repositório → caso de uso → controller)
    └── server.ts            # Configura o Express e registra rotas e middlewares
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

1. `POST /api/v1/trainers/:trainerId/captures` com `{ "pokemonName": "pikachu", "level": 5, "nickname": "Faísca" }` (`level` e `nickname` são opcionais)
2. O Zod valida o UUID do treinador, o nome, o nível (1 a 100) e o apelido (até 20 caracteres).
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

PostgreSQL 16, acessado via Prisma (`prisma/schema.prisma`):

```text
trainers 1 ──── N trainer_pokemons N ──── 1 pokemons
```

- **pokemons:** cache das **espécies** vindas da PokéAPI (id da PokéAPI, name, types, sprite, hp, attack, defense). Só guarda espécies que já foram capturadas por algum treinador.
- **trainers:** treinadores (UUID gerado pelo banco, e-mail único).
- **trainer_pokemons:** os Pokémon de cada treinador (entidade associativa): referência ao treinador e à espécie, `nickname` (opcional), `level` (1 a 100, padrão 1) e `captured_at`. Excluir um treinador apaga os Pokémon dele em cascata; a espécie continua no cache.

---

## 🛠️ Tecnologias Utilizadas

- **Runtime:** Node.js 22 + TypeScript
- **Framework web:** Express 5
- **Banco de dados:** PostgreSQL 16 + Prisma ORM
- **Validação:** Zod
- **API externa:** PokéAPI
- **Documentação:** OpenAPI 3.0, swagger-autogen e Swagger UI
- **Infraestrutura:** Docker e Docker Compose (API + PostgreSQL + Adminer)
- **Qualidade:** ESLint e Prettier

---

## 🚀 Como Executar

### Opção 1: Docker (recomendado)

```bash
# 1. Clonar o repositório
git clone https://github.com/Gbmott4/Pokemon-menager-API
cd pokemon-manager-api

# 2. Criar o .env a partir do exemplo e definir uma senha
cp .env.example .env

# 3. Subir API, banco e Adminer
docker compose up --build

# 4. (Só na primeira vez) criar as tabelas no banco
docker compose exec app npm run db:push
```

### Opção 2: Local (Node.js 18+)

Com um PostgreSQL rodando e a `DATABASE_URL` configurada no `.env`:

```bash
npm install
npm run prisma:generate
npm run db:push
npm start
```

### Endereços

- 🚀 **API:** `http://localhost:3333/api/v1`
- 📖 **Swagger UI:** `http://localhost:3333/api/docs`
- 🐘 **Adminer (visualizar o banco):** `http://localhost:8080` (servidor `db`)

---

## 📖 Endpoints

Todos os endpoints começam com `/api/v1`. A documentação interativa completa fica em `/api/docs`.

### Pokémon (espécies)

| Método | Endpoint | Descrição | Sucesso |
| --- | --- | --- | --- |
| GET | `/pokemons/:idOrName` | Consulta uma espécie pelo id ou nome (cache local → PokéAPI) | `200` |

### Treinadores

| Método | Endpoint | Descrição | Sucesso |
| --- | --- | --- | --- |
| POST | `/trainers` | Cadastra um treinador (retorna o UUID) | `201` |
| GET | `/trainers/:id` | Busca um treinador | `200` |
| PUT | `/trainers/:id` | Atualiza um treinador | `200` |
| DELETE | `/trainers/:id` | Exclui um treinador e os Pokémon dele | `204` |

### Pokémon dos treinadores

| Método | Endpoint | Descrição | Sucesso |
| --- | --- | --- | --- |
| POST | `/trainers/:trainerId/captures` | Captura um Pokémon (`level` e `nickname` opcionais) | `201` |
| GET | `/trainers/:trainerId/team` | Lista a equipe do treinador | `200` |
| GET | `/trainer-pokemons` | Lista todos os Pokémon capturados, com o nome do treinador | `200` |
| PATCH | `/trainer-pokemons/:id` | Altera o nível e/ou o apelido (`nickname: null` remove o apelido) | `200` |

---

## 🧪 Exemplos de Requisições

### Cadastrar um treinador e capturar Pokémon

```bash
# Cria o treinador; a resposta traz o "id" (UUID) em "data"
curl -X POST http://localhost:3333/api/v1/trainers \
  -H "Content-Type: application/json" \
  -d '{"name": "Ash Ketchum", "email": "ash@example.com", "city": "Pallet"}'

# Captura um Pokémon (troque <UUID> pelo id retornado acima)
curl -X POST http://localhost:3333/api/v1/trainers/<UUID>/captures \
  -H "Content-Type: application/json" \
  -d '{"pokemonName": "pikachu", "level": 5, "nickname": "Faísca"}'

# Vê a equipe
curl http://localhost:3333/api/v1/trainers/<UUID>/team
```

### Listar e atualizar os Pokémon dos treinadores

```bash
# Todos os Pokémon capturados, com o nome do treinador
curl http://localhost:3333/api/v1/trainer-pokemons

# Sobe o nível e troca o apelido (troque <ID> pelo id do Pokémon do treinador)
curl -X PATCH http://localhost:3333/api/v1/trainer-pokemons/<ID> \
  -H "Content-Type: application/json" \
  -d '{"level": 15, "nickname": "Raio"}'
```

### Consultar uma espécie

```bash
curl http://localhost:3333/api/v1/pokemons/bulbasaur
curl http://localhost:3333/api/v1/pokemons/25
```

---

## 👤 Autor

Desenvolvido por **Gabriel Neves Motta Oliveira**, estudante de Ciência da Computação.
