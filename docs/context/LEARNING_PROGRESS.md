# Прогресс обучения

В начале проекта (11 июля) пользователь уже знал React и TypeScript на уровне Junior, backend изучался практически с нуля. Цель — современный production-oriented fullstack, понимание решений для собеседований и реальных проектов. Уровень освоения ниже отражает обсуждение/реализацию, не формальную аттестацию.

| Тема | Что уже разбирали и применяли | Дальнейшее закрепление |
|---|---|---|
| Domain-first | Use cases, glossary, domain/ER/physical model, бизнес-полнота vs целостность | Не повторять с нуля |
| PostgreSQL | UUID, PK/FK, UNIQUE с NULL, CHECK, enum, timestamps, индексы, delete policies, M:N и explicit join, ACID | Query plans, конкуренция, scoped locks |
| Prisma | schema, map/relations, generate/validate/migrate, ручной SQL, adapter-pg, include/select, GetPayload, ошибки P2002/P2003/P2025 | Транзакционные и production миграции |
| NestJS | CLI, modules/providers/exports/imports, DI, controllers/services, decorators, config, lifecycle hooks, pipes, interceptors | Guards/Auth, filters, OpenAPI |
| REST и DTO | GET/POST/PATCH/PUT/DELETE, 201/204/400/404/409, UUID, runtime validation, whitelist, PartialType/OmitType, null/undefined | Публичный API, publication contracts |
| TypeScript | strict, types vs runtime, ESM .js imports, type-only, satisfies, as const/readonly, generics, interfaces/callbacks | Не повторять основы; generics при реальной задаче |
| Media | S3 SDK, buckets, config, HeadBucket, multipart/Multer, Sharp, WebP, metadata, compensation, response mapping | Orphan cleanup и production media |
| Vitest | unit vs integration vs E2E, describe/it/expect, vi.fn, spyOn, mocks, matchers, тестирование Storage реальными примерами | Расширять coverage по реальным модулям |
| Архитектура | Adapter, composition vs inheritance, DI, separation of concerns, callback удаления, преждевременные абстракции | Сравнение после новых реализаций |
| Ordering | Set equality, scope, transactions, advisory locks, двухфазное обновление, nullable unique, детерминированный orderBy | Service/Product, локальные scope, rollback/concurrency |
| Инфраструктура | npm workspaces, Docker/Compose, env, git/PR, build/lint | CI/CD, deploy, security/observability |

Следующий урок: короткое закрепление PostgreSQL nullable UNIQUE для Service, миграция и самостоятельная реализация. Новые темы объяснять непосредственно на CMS. Не выдавать готовую реализацию по умолчанию.
