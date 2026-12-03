# PROGRESS.md — Taxi Platform

Обновлено: итерация 0 (Каркас) — ЗАВЕРШЕНА.

## Статус модулей

| # | Модуль | Статус | Примечание |
|---|--------|--------|------------|
| 0 | Каркас (монорепо, compose, CI, health, metrics, каркас NestJS) | ✅ Готов | тесты зелёные, lint/typecheck чистые |
| 1 | Схема БД (полная Prisma-схема, миграции, seed, ER-диаграмма) | ⬜ Не начат | следующий |
| 2 | Auth + пользователи (SMS-логин, JWT, RBAC, документы) | ⬜ Не начат | |
| 3 | Гео + тарифы (PostGIS, геозоны, pricing-движок) | ⬜ Не начат | |
| 4 | Orders + назначение + realtime | ⬜ Не начат | |
| 5 | Платежи | ⬜ Не начат | |
| 6 | Чат + уведомления + тикеты | ⬜ Не начат | |
| 7 | Flutter: пассажир | ⬜ Не начат | |
| 8 | Flutter: водитель | ⬜ Не начат | |
| 9 | Web: диспетчерская | ⬜ Не начат | |
| 10 | Web: админ-панель | ⬜ Не начат | |
| 11 | Наблюдаемость + отчёты | ⬜ Не начат | |
| 12 | Полировка + приёмка | ⬜ Не начат | |

## Что готово в модуле 0

- Монорепо pnpm workspace: `apps/api` (NestJS 10), `packages/shared` (общие типы), места под Flutter/React-приложения.
- `docker-compose.yml`: Postgres 16 + PostGIS 3, Redis 7, MinIO, MailHog, API (multi-stage Dockerfile), healthchecks.
- `.env.example` — все переменные ТЗ.11 (включая `SMS_PROVIDER`, `MAPS_PROVIDER`, `PAYMENT_PROVIDER`, `STORAGE_PROVIDER`, `CALL_PROVIDER`, бизнес-параметры).
- NestJS-каркас: strict TS, env-валидация (class-validator), Helmet, CORS whitelist из env, cookie-parser, единый формат ошибок `{ code, message, details? }` (глобальный фильтр), requestId (заголовок `x-request-id` + middleware + интерцептор), `ValidationPipe` (whitelist + transform), Swagger на `/api/docs` (+ `/api/docs-json`), graceful shutdown (`enableShutdownHooks`).
- Эндпоинты: `GET /healthz`, `GET /readyz` (контракт фиксирован; проверка зависимостей подключается в модуле 11), `GET /metrics` (prom-client, префикс `taxi_`, ~170 метрик).
- Тесты: unit (env-валидация, фильтр ошибок, metrics registry) + e2e (`/healthz`, `/readyz`, `x-request-id` входящий/исходящий, единый формат 404) — e2e поднимает приложение как `main.ts` (middleware в цепочке). Все зелёные: 11 unit + 5 e2e.
- CI (GitHub Actions): линт → typecheck → `prisma migrate deploy` → unit → e2e, с service-контейнерами Postgres+PostGIS и Redis.
- Makefile: install/build/lint/typecheck/test/test-e2e/test-cov/up/down/migrate/migrate-dev/seed/format.
- `packages/shared`: типы `ApiErrorBody`, `OrderStatus`, `Role`, `VehicleClass`.
- Smoke-прогон скомпилированного `main.js` с env из `.env.example`: healthz/readyz/metrics/404/swagger проверены curl-эквивалентом (Node http) — всё отвечает.

Найдено и исправлено в ходе приёмки: `requestIdMiddleware` не вызывал `next()` (запрос зависал). Добавлен e2e-тест, регистрирующий middleware в цепочку приложения, чтобы регрессия ловилась навсегда.

## Принятые решения (ADR)

- **ADR-001. Prisma вместо TypeORM.** Выбран Prisma: строгая типизация из коробки, декларативная схема ТЗ.6. PostGIS-типы (GEOGRAPHY(POLYGON,4326)) добавляются через `Unsupported`-поля + raw SQL в миграциях, GIST-индексы — в миграционном SQL (Prisma их не генерирует).
- **ADR-002. Менеджер пакетов — pnpm workspace.** Стек ТЗ не фиксирует менеджер; pnpm даёт дешёвые воркспейсы для монорепо (api + shared + будущие web-панели) и быстрый CI-кэш.
- **ADR-003. Линтер — Biome.** Один инструмент на lint + format, `noConsole: error` соответствует запрету console.log, `noExplicitAny: error`. Для NestJS включён `unsafeParameterDecoratorsEnabled` (параметр-декораторы `@Res` и т.п.), отключено `useImportType` (конфликтует с DI: Nest требует value-импорты для инъекции).
- **ADR-004. Structured logging: Logger из @nestjs/common → pino.** В модуле 0 используется встроенный Logger NestJS (обёртка); полный pino с requestId-контекстом подключается в модуле 11 (наблюдаемость), когда появятся сервисы с полезной нагрузкой. Правило «никаких console.log в production-коде» уже обеспечивается линтером.
- **ADR-005. `/readyz` в модуле 0 отвечает контрактом `{status, checks}` без реальных проверок зависимостей** (Prisma-клиент и Redis ещё не подключены — их нет до модулей 1–2). Проверки Postgres/Redis подключаются в модуле 11; это отражено в коде и здесь. Не BLOCKED: контракт эндпоинта стабилен.
- **ADR-006. Jest вместо Vitest для API.** ТЗ фиксирует Jest + Supertest + Testcontainers для backend; Vitest остаётся для web-панелей (модули 9–10).
- **ADR-007. Version pinning.** Все зависимости фиксированы caret-версиями из одной эпохи (Nest 10.x, Prisma 6.x, biome 1.9.x); `pnpm-lock.yaml` коммитится — сборка воспроизводима.
- **ADR-008. Swagger.** Спека строится из кода (`@nestjs/swagger`), доступна на `/api/docs` (UI) и `/api/docs-json` (JSON). Все эндпоинты модулей обязаны иметь `@ApiTags`/`@ApiOperation` — проверяется ревью каждой итерации.

## Открытые вопросы

- Testcontainers для e2e: в ТЗ упомянуты, в модуле 0 e2e гоняется против локального Postgres/Redis из docker-compose (CI использует service-контейнеры). Testcontainers-раннер добавим в модуле 1 вместе с первой реальной миграцией БД.
- Flutter SDK в песочнице отсутствует; сборка мобильных приложений (модули 7–8) будет проверяться `flutter analyze`-совместимой структурой + юнит-тестами Dart, реальная сборка APK остаётся за окружением разработчика.

## Определение следующего шага

Модуль 1 «Схема БД»: полная Prisma-схема по ТЗ.6 (все 27 таблиц), начальная миграция (+PostGIS-расширение, геометрия, GIST-индексы, частичный индекс `orders.scheduled_at WHERE NOT NULL`), seed (5 городов, 20 водителей, 10 пассажиров, тарифы, промокоды, примеры заказов), ER-диаграмма в `docs/`.
