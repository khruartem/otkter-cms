# OTKTER CMS

**Русский** | [English](./README.en.md)

Система управления контентом сайта творческого объединения [«Открытая Территория»](https://otkter.ru/).

Проект разрабатывается как полноценное fullstack-приложение с акцентом на проектирование предметной области, архитектуру, качество кода, тестирование и production-практики.

## О проекте

CMS предназначена для управления проектами, услугами, персонами и товарами, их категориями, галереями, изображениями, событиями, участниками и другой связанной информацией. Публичный сайт в дальнейшем будет получать опубликованный контент через API.

Помимо решения реальной прикладной задачи, проект служит для глубокого изучения современной backend- и fullstack-разработки: от доменного моделирования и PostgreSQL до эксплуатации приложения.

## Текущий статус

🚧 **Активная разработка backend. ServicesModule и ProductsModule реализованы в согласованном объёме. Следующий этап — локальная сортировка Photo и SocialMedia.**

| Область | Состояние |
|---|---|
| Доменная модель и БД | 22 модели Prisma, PostgreSQL, SQL-миграции и ограничения целостности |
| Projects / Persons | CRUD, реализованные связи, глобальная сортировка |
| Services | CRUD, глобальная сортировка, пять ролей изображений, участники и галерея |
| Categories / Events | CRUD категорий, управление событиями проектов |
| Storage / Images | S3, загрузка изображений, преобразование в WebP, метаданные, защищённое удаление |
| Photos / SocialMedias | Операции для Project/Person/Service/Product (Photo) и Person (SocialMedia); локальная сортировка ещё предстоит |
| Ordering | Переиспользуемый транзакционный сервис и адаптеры Project / Person / Service / Product |
| Products | CRUD, глобальная сортировка, четыре роли Image, категории, галерея, списки и элементы характеристик |
| Publication / Auth / Public API | Требования определены частично; реализация предстоит |
| Backend QA / Admin frontend / CI/CD | Запланированы; стек admin согласован |

На 20.12.2026 пользователь подтвердил 273/273 ручных функциональных сценариев Product, 30/30 целевых регрессионных сценариев категорий и 12/12 конфликтов уникальности (315/315), а также сборку и линтер после PR #139. P2002 восстановлен PR #140, текст сообщения исправлен PR #141 (TD-20 закрыт). На 08.12.2026 пользователь подтвердил 108/108 ручных функциональных сценариев ServicesModule и 27/27 целевых регрессионных сценариев ProjectsModule после рефакторинга участников (135/135 всего), а также сборку и запуск. Ранее глобальная сортировка персон и запрет прямого изменения позиции прошли 14 ручных сценариев. Это не показатель автоматического тестового покрытия. Системное автоматизированное тестирование всех backend-модулей выделено в отдельный этап после backend и архитектурного аудита. Подробности — в [статусе разработки](docs/context/DEVELOPMENT_STATUS.md) и реестрах сценариев [Service](docs/testing/services-manual.md) и [Product](docs/testing/products-manual.md).

## Архитектура

Монорепозиторий на npm workspaces. Backend — модульный монолит на NestJS. Административный frontend на Next.js будет добавлен после функциональной разработки backend, архитектурного аудита, QA и актуализации дизайн-макетов. NestJS остаётся самостоятельным приложением и владельцем доменной логики, бизнес-валидации, авторизации, глобальной сессии, PostgreSQL и Prisma. Next.js обращается к нему через REST API, не дублирует бизнес-логику и не работает напрямую с доменными таблицами. Публичный сайт использует NestJS API независимо от административной панели. См. [ADR-19](docs/adr/README.md#adr-19-nextjs-для-административной-панели).

```text
otkter-cms/
├── apps/
│   └── api/                 # NestJS API
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── docs/
│   ├── domain/
│   ├── architecture/
│   ├── adr/
│   ├── context/
│   ├── api/
│   └── testing/
├── AGENTS.md
├── .env.example
├── compose.yml
├── prisma.config.ts
├── package.json
├── package-lock.json
├── README.md
└── README.en.md
```

Реализованные модули API: Prisma, Storage, Images, Categories, Projects, Events, Persons, SocialMedias, Photos, Ordering, Services, Products. Конфигурация централизована через NestJS ConfigModule. Приложение admin ещё не создано.

### Ключевые решения

- **Реляционная целостность:** UUID, foreign keys, уникальные ограничения, CHECK и индексы; Prisma не заменяет знание SQL.
- **Медиа:** отдельная модель Image, метаданные и ключ объекта в БД, физический файл в S3. Любая существующая ссылка запрещает удаление изображения (RESTRICT). Для MVP используется публичный бакет; доступность файлов черновиков по прямой ссылке принята как ограничение.
- **Сортировка:** nullable `sortOrder`, позиции 1..N; общая логика, адаптеры доменных сущностей, транзакции и PostgreSQL advisory locks. Глобальный UNIQUE реализован для Project, Person, Service, Product. Локальные области сортировки предстоит интегрировать.
- **Контракты:** явные DTO, include-конфигурации и ResponseMapper; общий контракт и mapper участников Project/Service без объединения доменных операций; общий AssignCategoryDto и единый ProductResponseMapper для вложенных характеристик.
- **Публикация:** независимые состояния draft/published; целевая модель предусматривает отдельные операции смены статуса и бизнес-валидацию.
- **Доступ:** целевое требование — разрешённые корпоративные аккаунты и одна активная сессия на всю CMS. Конкретный способ аутентификации ещё не утверждён.

## Технологии

| Область | Стек |
|---|---|
| Backend | Node.js, TypeScript, NestJS, REST API, DTO, class-validator, class-transformer |
| База данных | PostgreSQL 17, Prisma ORM, SQL-миграции |
| Медиа | Yandex Object Storage (S3), AWS SDK, Sharp |
| Тестирование и качество | Vitest, Supertest, Oxlint, Prettier; unit, integration, E2E |
| Инфраструктура | npm workspaces, Docker Compose (PostgreSQL) |
| Frontend (утверждённый план) | Next.js, React, TypeScript, App Router |
| Далее (план) | OpenAPI / Swagger, Auth, GitHub Actions, CI/CD, развёртывание в Yandex Cloud |

TanStack Query, Axios, React Hook Form, Zod, CSS Modules / SCSS, dnd-kit, Vitest для frontend и Playwright — кандидаты; BFF, Server Actions, Route Handlers и конкретные стратегии кеширования не согласованы. Выбор будет сделан на этапе проектирования frontend. Переход с Vite/React Router на Next.js принят ради освоения RSC/Client Components, рендеринга, кеширования, гидратации, серверного контекста и эксплуатации Next.js.

## Принципы разработки

- **Domain-first:** предметная область → сценарии → доменная модель → модель данных → API → архитектура → реализация.
- **Модульность и явные контракты:** границы ответственности, DTO, мапперы, обработка ошибок.
- **Production-oriented development:** безопасность, валидация, транзакции, миграции, тестирование и эксплуатация рассматриваются как часть архитектуры.
- **Минимум неоправданной сложности:** новые абстракции и инфраструктурные компоненты вводятся при подтверждённой необходимости.

## Документация

Документация преимущественно на русском языке; обе версии README синхронизируются при изменениях.

| Раздел | Назначение |
|---|---|
| [Domain](docs/domain/) | Предметная область, термины, сценарии, сущности и бизнес-правила |
| [Architecture](docs/architecture/) | ER-модель, PostgreSQL, матрица публикации |
| [ADR](docs/adr/README.md) | Архитектурные решения и обоснования |
| [START_HERE](docs/context/START_HERE.md) | Точка входа в контекст проекта |
| [DEVELOPMENT_STATUS](docs/context/DEVELOPMENT_STATUS.md) | Текущее состояние и результаты проверок |
| [ROADMAP](docs/context/ROADMAP.md) | План разработки |
| [TECHNICAL_DEBT](docs/context/TECHNICAL_DEBT.md) | Технический долг, отложенные решения и открытые вопросы |
| [Services API](docs/api/services.md) | Реализованные REST-контракты услуг, участников и фотографий |
| [Services tests](docs/testing/services-manual.md) | Реестр ручных и регрессионных сценариев |
| [Products API](docs/api/products.md) | REST-контракты товаров, категорий, фотографий и характеристик |
| [Products tests](docs/testing/products-manual.md) | Реестр ручных и регрессионных сценариев |
| [AGENTS.md](AGENTS.md) | Правила работы AI-ассистентов |

## Roadmap

- [x] Доменное моделирование, ER, PostgreSQL, начальные миграции
- [x] Базовый API, конфигурация, хранение изображений, категории
- [x] Projects и Persons: базовый CRUD и глобальная сортировка
- [x] ServicesModule: CRUD, глобальный порядок, участники, галерея
- [x] ProductsModule: CRUD, глобальный порядок, категории, галерея и характеристики
- [ ] Локальная сортировка Photo и SocialMedia
- [ ] Оставшиеся связанные сущности, публикация, публичный API и авторизация
- [ ] Архитектурный аудит backend
- [ ] Backend Testing & Quality Assurance: unit, integration, E2E, security, concurrency, coverage, CI
- [ ] Актуализация макетов и административный frontend на Next.js
- [ ] CI/CD, развёртывание и интеграция публичного сайта

Порядок последующих этапов уточняется в [ROADMAP.md](docs/context/ROADMAP.md). До QA сохраняются ручное функциональное и целевое регрессионное тестирование каждого модуля; ранние критические проверки при необходимости согласуются отдельно.

## Локальный запуск

Понадобятся совместимые с зависимостями проекта Node.js и npm, Docker с Compose, доступ к S3-совместимому бакету. Команды выполняются из корня репозитория.

1. Установить зависимости:

   ```bash
   npm ci
   ```

2. Создать `.env` на основе `.env.example`. Для локального PostgreSQL из `compose.yml`:

   ```dotenv
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/otkter_cms
   ```

   Заполнить `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` для своего тестового бакета. API проверяет доступ к бакету при старте. Не коммитить секреты и не использовать production-ресурсы для тестирования.

3. Запустить БД, применить миграции и сгенерировать Prisma Client:

   ```bash
   docker compose up -d postgres
   npx prisma migrate deploy
   npx prisma generate
   ```

4. Запустить API:

   ```bash
   npm run start:dev -w apps/api
   ```

   По умолчанию API доступен на `http://localhost:3000`. Авторизация ещё не реализована: не открывать development API в публичный интернет.

### Проверки

```bash
npm run lint -w apps/api
npm run build -w apps/api
npm run test -w apps/api
npm run test:integration -w apps/api
npm run test:e2e -w apps/api
```

Интеграционные тесты требуют соответствующего окружения; использовать отдельные тестовые ресурсы. Наличие команд не означает полного покрытия всех сценариев.

## Разработчик и обратная связь

Проект разрабатывает и поддерживает [@khruartem](https://github.com/khruartem). Вопросы и предложения — через [GitHub Issues](https://github.com/khruartem/otkter-cms/issues).

**Создано с ❤️ для [Открытой Территории](https://otkter.ru/).**

## Лицензия

MIT — заявлена в исходном README; отдельный файл LICENSE предстоит добавить для формального оформления условий лицензии.
