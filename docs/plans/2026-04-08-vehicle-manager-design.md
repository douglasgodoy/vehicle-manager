# Vehicle Manager — Design Document

**Date:** 2026-04-08
**Status:** Approved

## Overview

Full-stack vehicle CRUD application with NestJS monorepo, SQS-based audit microservice, Angular frontend, and Docker Compose orchestration.

## Stack

- Node.js 24 LTS, NestJS 10, TypeORM, PostgreSQL 16
- ElasticMQ (local SQS emulator), @ssut/nestjs-sqs
- Angular 18 (frontend, designed via /frontend-design skill)
- Jest (unit + e2e), Docker Compose
- @nestjs/throttler (rate limiting), URI versioning

## Architecture

Monorepo with two NestJS apps + Angular frontend:

```
vehicle-manager/
├── apps/
│   ├── api/          ← REST API (port 3000)
│   ├── worker/       ← SQS consumer (audit log)
│   └── frontend/     ← Angular app (port 4200)
├── libs/
│   └── shared/       ← DTOs, interfaces, enums
├── docker-compose.yml
├── Dockerfile.api / Dockerfile.worker / Dockerfile.frontend
└── nest-cli.json
```

## Database Schema

### vehicles
- id: UUID PK
- placa: VARCHAR(7) UNIQUE (Mercosul format)
- chassi: VARCHAR(17) UNIQUE (VIN)
- renavam: VARCHAR(11) UNIQUE
- modelo: VARCHAR(100)
- marca: VARCHAR(100)
- ano: INTEGER
- created_at, updated_at: TIMESTAMP

### vehicle_audit_logs
- id: UUID PK
- vehicle_id: UUID
- action: VARCHAR(10) — CREATE, UPDATE, DELETE
- payload: JSONB (vehicle snapshot)
- processed_at: TIMESTAMP

## API Design

Base: `/api/v1`

- GET    `/api/v1/vehicles`      — List (paginated: ?page=1&limit=10)
- GET    `/api/v1/vehicles/:id`  — Get by ID
- POST   `/api/v1/vehicles`      — Create
- PATCH  `/api/v1/vehicles/:id`  — Update
- DELETE `/api/v1/vehicles/:id`  — Delete

Rate limit: 60 req/min per IP via @nestjs/throttler.
Versioning: NestJS URI versioning (VersioningType.URI).

## SQS Microservice Flow

API publishes `{ action, vehicleId, payload, timestamp }` to `vehicle-events` queue after each CUD operation. Worker consumes messages and writes to `vehicle_audit_logs` table.

Local dev uses ElasticMQ (softwaremill/elasticmq) on port 9324.

## Docker Compose Services

| Service    | Image                       | Port |
|------------|-----------------------------|------|
| postgres   | postgres:16-alpine          | 5432 |
| elasticmq  | softwaremill/elasticmq      | 9324 |
| api        | Dockerfile.api (Node 24)    | 3000 |
| worker     | Dockerfile.worker (Node 24) | —    |
| frontend   | Dockerfile.frontend (nginx) | 4200 |

## Testing Strategy

- Unit: vehicle service CRUD, DTO validation, SQS producer, audit consumer
- E2E: HTTP lifecycle against test database
- Coverage: core service methods + controller endpoints
