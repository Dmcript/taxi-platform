SHELL := /bin/bash
.PHONY: help install build lint typecheck test test-e2e test-cov up down seed migrate migrate-dev format

help:
	@echo "make install      - install all workspace dependencies (pnpm)"
	@echo "make build        - build api"
	@echo "make lint         - lint api (biome check)"
	@echo "make typecheck    - tsc --noEmit"
	@echo "make test         - run unit tests"
	@echo "make test-e2e     - run e2e tests (needs local postgres/redis or overrides)"
	@echo "make test-cov     - unit tests with coverage"
	@echo "make up           - docker compose up -d (postgres, redis, minio, mailhog, api)"
	@echo "make down         - docker compose down"
	@echo "make migrate      - prisma migrate deploy (against DATABASE_URL)"
	@echo "make migrate-dev  - prisma migrate dev"
	@echo "make seed         - prisma db seed (5 cities, 20 drivers, 10 passengers, tariffs, promos, orders)"
	@echo "make format       - biome format + fix"

install:
	pnpm install

build:
	pnpm run build

lint:
	pnpm run lint

typecheck:
	pnpm run typecheck

test:
	pnpm run test

test-e2e:
	pnpm run test:e2e

test-cov:
	pnpm run test:cov

up:
	docker compose up -d --build

down:
	docker compose down

migrate:
	pnpm --filter @taxi/api exec prisma migrate deploy

migrate-dev:
	pnpm --filter @taxi/api exec prisma migrate dev

seed:
	pnpm --filter @taxi/api exec prisma db seed

format:
	pnpm exec biome check --write apps packages
