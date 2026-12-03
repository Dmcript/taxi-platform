# Taxi Platform

Production monorepo for a taxi service operating inside a fixed list of permitted settlements (geofenced).

## Stack

- **Backend**: NestJS 10, TypeScript (strict), Prisma, PostgreSQL 16 + PostGIS 3, Redis 7 + BullMQ, Socket.IO, JWT + refresh rotation, class-validator, pino, prom-client, Jest + Supertest
- **Mobile (passenger / driver)**: Flutter 3.24+
- **Web**: React 18 + TypeScript + Vite (dispatcher panel, admin panel)
- **Infra**: Docker Compose (Postgres+PostGIS, Redis, backend, MinIO, MailHog), GitHub Actions, Nginx

## Layout

```
taxi-platform/
├── apps/
│   ├── api/                 # NestJS backend
│   ├── web-dispatcher/      # React dispatcher panel (module 9)
│   ├── web-admin/           # React admin panel (module 10)
│   └── mobile/
│       ├── passenger/       # Flutter passenger app (module 7)
│       └── driver/          # Flutter driver app (module 8)
├── packages/
│   └── shared/              # Shared TS types (error shape, enums)
├── infra/                   # Nginx, Grafana dashboards
├── docs/                    # ER diagram, acceptance, deploy
├── scripts/                 # Helper scripts
├── docker-compose.yml
├── Makefile
└── .github/workflows/ci.yml
```

## Quick start (local)

```bash
cp .env.example .env          # fill secrets if you plan to go beyond mocks
make install                  # pnpm install
make up                       # postgres, redis, minio, mailhog, api
make migrate                  # prisma migrate deploy
make seed                     # 5 cities, 20 drivers, 10 passengers, tariffs, promos, orders
```

API: http://localhost:3000 — Swagger: http://localhost:3000/api/docs
Health: http://localhost:3000/healthz · http://localhost:3000/readyz · http://localhost:3000/metrics

## Development

```bash
make lint         # biome check
make typecheck    # tsc --noEmit
make test         # unit tests
make test-e2e     # e2e (needs DATABASE_URL / REDIS_URL)
make test-cov     # coverage report
```

## Progress

See [PROGRESS.md](./PROGRESS.md) for module status, decisions (ADR) and the iteration queue.
