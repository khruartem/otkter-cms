# Контекст проекта

## Цели
CMS управляет контентом публичного сайта https://otkter.ru: проекты, услуги, персоны, мерч, категории, медиа, публикация. Публичные посетители не используют административное приложение. Второй результат — эталонный портфолио-проект и освоение backend/fullstack на реальных задачах, с пониманием PostgreSQL и production-практик.

## Границы MVP
Четыре root-entity: Project, Service, Person, Product. См. существующие `docs/domain/01–06` и `docs/architecture/08–10`. Не дублировать эти документы. Category переиспользуется проектами, персонами и товарами; Service имеет собственную categoryIcon (Image), не Category. Photo имеет ровно одного владельца из четырёх root; Action — Project/Service/Product; Characteristic — Project/Service. MediaMention связан с Project/Person; Event только с Project; CTA максимум один на Service; роли участников через ProjectPerson/ServicePerson; характеристики товара имеют группы и элементы.

Черновик допускает неполноту. Публикация — отдельная операция, проверяет title, slug, image, shortDescription; Project/Person/Product — категорию; Service — categoryIcon; Product — цену и условные непустые списки характеристик. Удаление root разрешено только в draft (ещё не реализовано). Изменение опубликованных данных должно отображаться на сайте. Project.isMain, isActive, categoryIsAttention и Product.isAvailable независимы от публикации. Project.isActive=true означает действующий проект по актуальной документации. Event не хранит isActive: событие считается прошедшим со следующего календарного дня; длительность один день. Часовой пояс бизнес-даты нужно уточнить при реализации.

## Авторизация — уточнение от 18 ноября
Пять согласованных корпоративных аккаунтов; одна активная сессия на всю CMS, включая запрет повторного входа того же пользователя. Нет параллельного редактирования и отдельной истории редакций MVP. Реальные адреса не хранить в публичной документации; способ конфигурации allowlist определить позже. Passwordless по email, PostgreSQL, атомарный захват сессии, heartbeat/30 минут, 409 при занятой CMS, одинаковые права — обсуждавшийся дизайн, детали проверить и согласовать в AuthModule. Прежний общий пароль и формулировка «один администратор» устарели. Не считать RBAC обязательным без новых требований.

## Стек
Фактически: npm workspaces (package-lock), Node.js, NestJS, TypeScript strict/ESM, Prisma 7 + adapter-pg/pg, PostgreSQL, Docker Compose, REST, class-validator/class-transformer, AWS SDK S3, Sharp/WebP, Vitest/Supertest, Oxlint, Prettier. Конфигурация через ConfigModule и корневой .env; только .env.example в git. Prisma в корне `prisma/`, клиент в `apps/api/src/generated/prisma/`.

Frontend (решение 08.12.2026, [ADR-19](../adr/README.md#adr-19-nextjs-для-административной-панели)): Next.js, React, TypeScript, App Router. Заменяет прежний план React + Vite + React Router для admin. TanStack Query, Axios, React Hook Form, Zod, CSS Modules / SCSS, dnd-kit, Vitest для frontend, Playwright — кандидаты, не утверждённые зависимости. План backend/инфраструктуры: Swagger/OpenAPI, auth, CI/CD и Yandex Cloud. Не считать запланированные компоненты реализованными. Первоначальный JWT/HttpOnly/Argon2 пересмотреть с учётом нового auth.

## Архитектура
Модульный монолит backend, domain-first, монорепозиторий. Controller → Service → PrismaService; controller использует ResponseMapper для HTTP-контракта. Общие инфраструктурные модули Storage, Prisma, Ordering. DTO отдельно от ORM-моделей. Типы payload выводятся из include-конфигураций. Доменные ошибки поверх общего handlePrismaError. Для MVP не создавать repository-слой или базовый CRUD без реальной необходимости. Для одинакового контракта участников Project и Service используются общие DTO и PersonParticipantResponseMapper из PersonsModule; операции над связями остаются в соответствующих доменных сервисах (ADR-20). Общий AssignCategoryDto из Categories используется в Projects/Persons/Products без объединения сервисов. В ProductsModule отдельные контроллеры и сервисы списков и элементов характеристик, но единый ProductResponseMapper с публичными методами toDto/toCharacteristicListDto/toCharacteristicDto (ADR-21); вложенные ресурсы читаются через Product. Price передаётся строкой, DTO ограничивает формат Decimal(10,2); boolean-флаги не принимают null. Сервис и DB CHECK обеспечивают непустой набор атрибутов характеристики даже в draft; бизнес-полнота списков при публикации остаётся ответственностью отдельного PublicationModule. Глобальный OrderingService используется всеми четырьмя root; локальная сортировка Photo/SocialMedia ещё не интегрирована.

Целевая граница приложений:

```text
Admin (Next.js) ── REST ──┐
                        ├── NestJS ── Prisma ── PostgreSQL
Public website ── REST ─┘        └── Storage / S3
```

NestJS остаётся самостоятельным backend-приложением и единственным владельцем доменной логики, бизнес-валидации, PostgreSQL/Prisma, авторизации и глобальной сессии. Next.js не дублирует эти обязанности и не обращается напрямую к доменным таблицам. Публичный сайт использует NestJS API независимо от admin. BFF, Server Actions, Route Handlers, кеширование и конкретные способы передачи сессии не утверждены; согласовать при проектировании frontend с учётом Auth. Дополнительная сложность Next.js осознанно принята ради обучения. Подробнее [ADR](../adr/README.md).

## Дизайн и качество
После завершения backend и архитектурного аудита сравнить существующие макеты CMS с реальными контрактами и подготовить ТЗ дизайнеру. Не подгонять backend под устаревший UI. Доступ к Figma ранее был ограничен лимитом Starter; сами макеты в этом восстановлении не просмотрены. До начала frontend также пройти отдельный этап Backend Testing & Quality Assurance; точную организацию работ согласовать согласно [ROADMAP](ROADMAP.md). До этого каждый модуль проверять вручную и проводить целевую регрессию.
