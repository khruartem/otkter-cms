# OTKTER CMS

[Русский](./README.md) | **English**

A content management system for the [Открытая Территория (Open Territory)](https://otkter.ru/) creative association website.

The project is being developed as a full-stack application with a focus on domain modeling, software architecture, code quality, testing, and production engineering practices.

## About

The CMS is designed to manage projects, services, people, and merchandise, including their categories, galleries, images, events, participants, and other related content. The public website will eventually consume published content through the API.

Alongside solving a real-world problem, the project is an in-depth exploration of modern backend and full-stack development, from domain modeling and PostgreSQL to application operations.

## Project Status

🚧 **Active backend development. Next milestone: ServicesModule.**

| Area | Status |
|---|---|
| Domain and database | 22 Prisma models, PostgreSQL, SQL migrations, and integrity constraints |
| Projects / Persons | CRUD, implemented relationships, global ordering |
| Categories / Events | Category CRUD and project event management |
| Storage / Images | S3, image uploads, WebP conversion, metadata, and restricted deletion |
| Photos / SocialMedias | Operations for implemented owners; local ordering is pending |
| Ordering | Reusable transactional service with Project and Person adapters |
| Services / Products | Database models exist; API implementation is pending |
| Publication / Auth / Public API | Requirements partially defined; implementation pending |
| Admin frontend / CI/CD | Planned |

Global person ordering and rejection of direct position changes through CRUD passed 14 manual test scenarios. This is not an automated test coverage metric. See the [development status](docs/context/DEVELOPMENT_STATUS.md) for details and the current next step.

## Architecture

An npm workspaces monorepo with a NestJS modular monolith backend. The admin frontend will be added after backend development and a review of the design mockups.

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
│   └── context/
├── AGENTS.md
├── .env.example
├── compose.yml
├── prisma.config.ts
├── package.json
├── package-lock.json
├── README.md
└── README.en.md
```

Implemented API modules: Prisma, Storage, Images, Categories, Projects, Events, Persons, SocialMedias, Photos, and Ordering. Configuration is centralized through NestJS ConfigModule.

### Key design decisions

- **Relational integrity:** UUIDs, foreign keys, unique constraints, CHECK constraints, and indexes. Prisma complements rather than replaces SQL knowledge.
- **Media:** a separate Image model stores metadata and object keys; physical files reside in S3. Any existing reference prevents image deletion (RESTRICT). A public bucket is used for the MVP; direct URL access to draft images is an accepted limitation.
- **Ordering:** nullable `sortOrder`, contiguous positions from 1 to N, shared logic, domain adapters, transactions, and PostgreSQL advisory locks. Position uniqueness is enforced by the database where the relevant migrations exist. Local ordering scopes are pending integration.
- **Publication:** independent draft/published states. The target design uses dedicated state transition operations and business validation.
- **Access:** the target requirement is approved corporate accounts with a single active session across the CMS. The specific authentication mechanism has not yet been finalized.

## Tech Stack

| Area | Technologies |
|---|---|
| Backend | Node.js, TypeScript, NestJS, REST API, DTOs, class-validator, class-transformer |
| Database | PostgreSQL 17, Prisma ORM, SQL migrations |
| Media | Yandex Object Storage (S3), AWS SDK, Sharp |
| Testing and quality | Vitest, Supertest, Oxlint, Prettier; unit, integration, E2E |
| Infrastructure | npm workspaces, Docker Compose (PostgreSQL) |
| Frontend (planned) | React, TypeScript, Vite, React Router, TanStack Query, Axios, CSS Modules / SCSS |
| Future work (planned) | OpenAPI / Swagger, Auth, GitHub Actions, CI/CD, Yandex Cloud deployment |

## Engineering Principles

- **Domain-first:** domain analysis → use cases → domain model → data model → API → architecture → implementation.
- **Modularity and explicit contracts:** clear responsibilities, DTOs, mappers, and error handling.
- **Production-oriented development:** security, validation, transactions, migrations, testing, and operations are integral parts of the architecture.
- **No unnecessary complexity:** introduce abstractions and infrastructure components only when there is a demonstrated need.

## Documentation

Project documentation is primarily in Russian. Both README versions are maintained together.

| Section | Purpose |
|---|---|
| [Domain](docs/domain/) | Domain overview, terminology, use cases, entities, and business rules |
| [Architecture](docs/architecture/) | ER model, PostgreSQL schema, publication validation matrix |
| [ADR](docs/adr/README.md) | Architectural decisions and their rationale |
| [START_HERE](docs/context/START_HERE.md) | Entry point for project context |
| [DEVELOPMENT_STATUS](docs/context/DEVELOPMENT_STATUS.md) | Current implementation status and verification results |
| [ROADMAP](docs/context/ROADMAP.md) | Development plan |
| [TECHNICAL_DEBT](docs/context/TECHNICAL_DEBT.md) | Technical debt, deferred decisions, and open questions |
| [AGENTS.md](AGENTS.md) | Working guidelines for AI assistants |

## Roadmap

- [x] Domain modeling, ER model, PostgreSQL, initial migrations
- [x] API foundation, configuration, image storage, categories
- [x] Projects and Persons: basic CRUD and global ordering
- [ ] ServicesModule
- [ ] ProductsModule
- [ ] Local ordering for Photo and SocialMedia
- [ ] Remaining related entities, publication, public API, and authentication
- [ ] Architecture review and expanded test coverage
- [ ] Design review and admin frontend
- [ ] CI/CD, deployment, and public website integration

The sequence of later milestones is refined in [ROADMAP.md](docs/context/ROADMAP.md).

## Local Development

Requirements: Node.js and npm compatible with the project dependencies, Docker with Compose, and access to an S3-compatible bucket. Run the following commands from the repository root.

1. Install dependencies:

   ```bash
   npm ci
   ```

2. Create `.env` from `.env.example`. For the local PostgreSQL instance configured in `compose.yml`:

   ```dotenv
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/otkter_cms
   ```

   Set `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, and `S3_SECRET_ACCESS_KEY` for your own test bucket. The API checks bucket access on startup. Do not commit secrets or use production resources for testing.

3. Start PostgreSQL, apply migrations, and generate Prisma Client:

   ```bash
   docker compose up -d postgres
   npx prisma migrate deploy
   npx prisma generate
   ```

4. Start the API:

   ```bash
   npm run start:dev -w apps/api
   ```

   The API is available at `http://localhost:3000` by default. Authentication is not implemented yet; do not expose the development API to the public internet.

### Checks

```bash
npm run lint -w apps/api
npm run build -w apps/api
npm run test -w apps/api
npm run test:integration -w apps/api
npm run test:e2e -w apps/api
```

Integration tests require an appropriately configured environment; use separate test resources. Available test commands do not imply complete coverage of all scenarios.

## Developer and Feedback

Developed and maintained by [@khruartem](https://github.com/khruartem). Questions and suggestions are welcome through [GitHub Issues](https://github.com/khruartem/otkter-cms/issues).

**Made with ❤️ for [Открытая Территория](https://otkter.ru/).**

## License

MIT — declared in the original README; a separate LICENSE file is still to be added to formally document the license terms.
