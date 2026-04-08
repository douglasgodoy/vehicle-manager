# Vehicle Manager

Aplicação full-stack para gerenciamento de veículos com CRUD completo, construída em arquitetura de microsserviços. Utiliza NestJS no back-end (API REST + Worker de auditoria), Angular no front-end e comunicação assíncrona via fila SQS (emulada localmente com ElasticMQ).

---

## Stack de Tecnologia

| Camada         | Tecnologia                                        |
|----------------|---------------------------------------------------|
| Runtime         | Node.js 24 LTS                                   |
| Back-end        | NestJS 11, TypeORM 0.3, class-validator           |
| Front-end       | Angular 18 (servido via nginx)                   |
| Banco de dados  | PostgreSQL 16                                     |
| Fila            | AWS SQS / ElasticMQ (emulador local)             |
| Testes          | Jest 30 (unit + e2e com SQLite in-memory)        |
| Infraestrutura  | Docker, Docker Compose                            |
| Rate Limiting   | @nestjs/throttler (60 req/min por IP)            |

---

## Arquitetura

```
                        ┌─────────────┐
                        │   Angular   │  :4200
                        │  (frontend) │
                        └──────┬──────┘
                               │ HTTP
                               ▼
                        ┌─────────────┐
         Cliente HTTP → │     API     │  :3000
                        │  (NestJS)   │
                        └──────┬──────┘
                               │ Publica evento
                               ▼
                        ┌─────────────┐
                        │  ElasticMQ  │  :9324
                        │  (fila SQS) │
                        └──────┬──────┘
                               │ Consome mensagem
                               ▼
                        ┌─────────────┐
                        │   Worker    │
                        │  (NestJS)   │
                        └──────┬──────┘
                               │ INSERT
                               ▼
                        ┌─────────────┐
                        │ PostgreSQL  │  :5432
                        │  vehicles   │
                        │  audit_logs │
                        └─────────────┘
```

A cada operação de escrita (criação, atualização ou exclusão), a API publica uma mensagem na fila `vehicle-events`. O Worker consome essa mensagem de forma assíncrona e persiste um registro em `vehicle_audit_logs`.

---

## Estrutura do Projeto

```
vehicle-manager/
├── apps/
│   ├── api/                    # Aplicação REST (porta 3000)
│   │   ├── src/
│   │   │   ├── vehicles/       # Módulo principal: entidade, serviço, controller
│   │   │   ├── queue/          # Módulo SQS: producer de eventos
│   │   │   └── app.module.ts
│   │   └── test/
│   │       ├── app.e2e-spec.ts # Testes E2E
│   │       └── jest-e2e.json
│   ├── worker/                 # Consumidor SQS (auditoria)
│   │   └── src/
│   │       └── audit/          # Handler, serviço e entidade de auditoria
│   └── frontend/               # Aplicação Angular (porta 4200)
├── libs/
│   └── shared/                 # DTOs, interfaces e enums compartilhados
│       └── src/
│           ├── dto/            # CreateVehicleDto, UpdateVehicleDto, PaginationQueryDto
│           ├── interfaces/     # IVehicle, IAuditEvent
│           └── enums/          # AuditAction (CREATE, UPDATE, DELETE)
├── Dockerfile.api
├── Dockerfile.worker
├── Dockerfile.frontend
├── docker-compose.yml
├── elasticmq.conf
├── nest-cli.json
└── .env.example
```

---

## Pré-requisitos

- [Node.js 24 LTS](https://nodejs.org/)
- [Docker](https://www.docker.com/) e [Docker Compose](https://docs.docker.com/compose/) (para execução em contêiner)

---

## Como Executar

### Com Docker (recomendado)

Sobe todos os serviços (PostgreSQL, ElasticMQ, API, Worker e Frontend) de uma só vez:

```bash
docker compose up --build
```

Após a inicialização:
- API disponível em: `http://localhost:3000`
- Frontend disponível em: `http://localhost:4200`
- ElasticMQ (console) disponível em: `http://localhost:9325`

Para parar e remover os contêineres:

```bash
docker compose down
```

---

### Sem Docker (desenvolvimento local)

#### 1. Configurar variáveis de ambiente

Copie o arquivo de exemplo e preencha os valores:

```bash
cp .env.example .env
```

Valores sugeridos para desenvolvimento local:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=vehicle_manager

SQS_ENDPOINT=http://localhost:9324
SQS_REGION=us-east-1
SQS_QUEUE_URL=http://localhost:9324/000000000000/vehicle-events
SQS_ACCESS_KEY_ID=test
SQS_SECRET_ACCESS_KEY=test

API_PORT=3000
THROTTLE_TTL=60000
THROTTLE_LIMIT=60
```

#### 2. Instalar dependências

```bash
npm install
```

#### 3. Subir a infraestrutura (banco e fila)

```bash
docker compose up postgres elasticmq -d
```

#### 4. Iniciar a API

```bash
npx nest start api --watch
```

#### 5. Iniciar o Worker

```bash
npx nest start worker --watch
```

#### 6. Iniciar o Frontend

```bash
cd apps/frontend
npm install
npm start
```

---

## Endpoints da API

Base URL: `http://localhost:3000/api/v1`

| Método   | Caminho           | Descrição                                      |
|----------|-------------------|------------------------------------------------|
| `POST`   | `/vehicles`       | Cadastra um novo veículo                       |
| `GET`    | `/vehicles`       | Lista veículos (paginado: `?page=1&limit=10`)  |
| `GET`    | `/vehicles/:id`   | Retorna um veículo pelo ID (UUID)              |
| `PATCH`  | `/vehicles/:id`   | Atualiza parcialmente um veículo               |
| `DELETE` | `/vehicles/:id`   | Remove um veículo                              |

### Exemplo de payload (POST/PATCH)

```json
{
  "placa": "ABC1D23",
  "chassi": "1HGBH41JXMN109186",
  "renavam": "12345678901",
  "modelo": "Civic",
  "marca": "Honda",
  "ano": 2023
}
```

> **Validacoes:** `placa` deve seguir o formato Mercosul (ex: `ABC1D23`). `chassi` deve ter 17 caracteres (VIN). `renavam` deve ter 11 digitos. Todos os campos sao obrigatorios no cadastro.

### Exemplo de resposta paginada (GET /vehicles)

```json
{
  "data": [
    {
      "id": "uuid-aqui",
      "placa": "ABC1D23",
      "chassi": "1HGBH41JXMN109186",
      "renavam": "12345678901",
      "modelo": "Civic",
      "marca": "Honda",
      "ano": 2023,
      "created_at": "2026-04-08T00:00:00.000Z",
      "updated_at": "2026-04-08T00:00:00.000Z"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 10
}
```

---

## Testes

### Testes unitarios

Executa todos os arquivos `*.spec.ts` do projeto:

```bash
npm test
```

Para executar com relatorio de cobertura:

```bash
npm run test:cov
```

### Testes E2E (API)

Executa os testes de integracao contra um banco SQLite em memoria (sem dependencias externas):

```bash
npx jest --config apps/api/test/jest-e2e.json
```

---

## Variaveis de Ambiente

Consulte o arquivo `.env.example` na raiz do projeto. A tabela abaixo descreve cada variavel:

| Variavel                | Descricao                                              | Exemplo                                               |
|-------------------------|--------------------------------------------------------|-------------------------------------------------------|
| `DB_HOST`               | Host do PostgreSQL                                     | `localhost`                                           |
| `DB_PORT`               | Porta do PostgreSQL                                    | `5432`                                                |
| `DB_USERNAME`           | Usuario do banco                                       | `postgres`                                            |
| `DB_PASSWORD`           | Senha do banco                                         | `postgres`                                            |
| `DB_DATABASE`           | Nome do banco de dados                                 | `vehicle_manager`                                     |
| `SQS_ENDPOINT`          | URL do endpoint SQS/ElasticMQ                          | `http://localhost:9324`                               |
| `SQS_REGION`            | Regiao AWS (qualquer valor para ElasticMQ)             | `us-east-1`                                           |
| `SQS_QUEUE_URL`         | URL completa da fila SQS                               | `http://localhost:9324/000000000000/vehicle-events`   |
| `SQS_ACCESS_KEY_ID`     | Chave de acesso AWS (use `test` para ElasticMQ)        | `test`                                                |
| `SQS_SECRET_ACCESS_KEY` | Chave secreta AWS (use `test` para ElasticMQ)          | `test`                                                |
| `API_PORT`              | Porta em que a API ira escutar                         | `3000`                                                |
| `THROTTLE_TTL`          | Janela de tempo do rate limit em milissegundos         | `60000`                                               |
| `THROTTLE_LIMIT`        | Numero maximo de requisicoes por janela por IP         | `60`                                                  |
