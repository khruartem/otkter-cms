# Контекст проекта

## Цели
CMS управляет контентом публичного сайта https://otkter.ru: проекты, услуги, персоны, мерч, категории, медиа, публикация. Публичные посетители не используют административное приложение. Второй результат — эталонный портфолио-проект и освоение backend/fullstack на реальных задачах, с пониманием PostgreSQL и production-практик.

## Границы MVP
Четыре root-entity: Project, Service, Person, Product. См. существующие `docs/domain/01–06` и `docs/architecture/08–10`. Не дублировать эти документы. Category переиспользуется проектами, персонами и товарами; Service имеет собственную categoryIcon (Image), не Category. Photo имеет ровно одного владельца из четырёх root; Action — Project/Service/Product; Characteristic — Project/Service. MediaMention связан с Project/Person; Event только с Project; CTA максимум один на Service; роли участников через ProjectPerson/ServicePerson; характеристики товара имеют группы и элементы.

Черновик допускает неполноту. Публикация — отдельная операция, проверяет title, slug, image, shortDescription; Project/Person/Product — категорию; Service — categoryIcon; Product — цену и условные непустые списки характеристик. Удаление root разрешено только в draft (ещё не реализовано). Изменение опубликованных данных должно отображаться на сайте. Project.isMain, isActive, categoryIsAttention и Product.isAvailable независимы от публикации. Project.isActive=true означает действующий проект по актуальной документации. Event не хранит isActive: событие считается прошедшим со следующего календарного дня; длительность один день. Часовой пояс бизнес-даты нужно уточнить при реализации.

## Авторизация — уточнение от 18 ноября
Пять согласованных корпоративных аккаунтов; одна активная сессия на всю CMS, включая запрет повторного входа того же пользователя. Нет параллельного редактирования и отдельной истории редакций MVP. Реальные адреса не хранить в публичной документации; способ конфигурации allowlist определить позже. Passwordless по email, PostgreSQL, атомарный захват сессии, heartbeat/30 минут, 409 при занятой CMS, одинаковые права — обсуждавшийся дизайн, детали проверить и согласовать в AuthModule. Прежний общий пароль и формулировка «один администратор» устарели. Не считать RBAC обязательным без новых требований.

## Стек
Фактически: npm workspaces (package-lock), Node.js, NestJS, TypeScript strict/ESM, Prisma 7 + adapter-pg/pg, PostgreSQL, Docker Compose, REST, class-validator/class-transformer, AWS SDK S3, Sharp/WebP, Vitest/Supertest, Oxlint, Prettier. Конфигурация через ConfigModule и корневой .env; только .env.example в git. Prisma в корне `prisma/`, клиент в `apps/api/src/generated/prisma/`. План: React/TS/Vite, React Router, TanStack Query, Axios, CSS Modules/SCSS; Swagger/OpenAPI, auth, CI/CD и Yandex Cloud. Не считать запланированные компоненты реализованными. Первоначальный JWT/HttpOnly/Argon2 пересмотреть с учётом нового auth.

## Архитектура
Модульный монолит, domain-first, монорепозиторий. Controller → Service → PrismaService; controller использует ResponseMapper для HTTP-контракта. Общие инфраструктурные модули Storage, Prisma, Ordering. DTO отдельно от ORM-моделей. Типы payload выводятся из include-конфигураций. Доменные ошибки поверх общего handlePrismaError. Для MVP не создавать repository-слой или базовый CRUD без реальной необходимости. Подробнее [ADR](../adr/README.md).

## Дизайн
После backend сравнить существующие макеты CMS с реальными контрактами и подготовить ТЗ дизайнеру. Не подгонять backend под устаревший UI. Доступ к Figma ранее был ограничен лимитом Starter; сами макеты в этом восстановлении не просмотрены.
