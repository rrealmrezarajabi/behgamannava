<div align="center">

# Behgaman Nava

### A production-ready business website and content management platform

Built for an Iranian IT services company with a polished Persian RTL storefront, a secure administration dashboard, and a fully tested deployment workflow.

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?style=flat-square&logo=prisma)](https://www.prisma.io/)
[![CI](https://img.shields.io/github/actions/workflow/status/rrealmrezarajabi/behgamannava/pipeline.yml?branch=main&style=flat-square&label=CI)](https://github.com/rrealmrezarajabi/behgamannava/actions/workflows/pipeline.yml)
[![Production](https://img.shields.io/badge/production-live-2ea44f?style=flat-square)](https://behgamannava.ir)

**[Live Website](https://behgamannava.ir)** · [Architecture](#architecture) · [CI/CD Pipeline](#cicd-pipeline) · [Deployment Guide](docs/DEPLOYMENT.md)

</div>

## Overview

Behgaman Nava is a full-stack web platform developed for **Behgaman Navagostar Saba**, an IT infrastructure and office equipment company. It combines a customer-facing website with a protected content management dashboard, allowing the business team to manage products, categories, services, and customer enquiries without touching the codebase.

The project is designed as more than a marketing website: it demonstrates feature-oriented architecture, server-side business logic, secure authentication, real database integration, structured error handling, observability, multi-layer automated testing, and containerized production deployment.

The application is live at **[behgamannava.ir](https://behgamannava.ir)**. This is the production deployment of the repository—not a static preview—with persistent PostgreSQL data and uploaded media, automated database migrations, HTTPS, runtime health checks, rate limiting, and error monitoring.

## Product Preview

### Customer-facing website

The responsive Persian interface presents the company's services and product catalogue, with server-rendered content, product search, category filters, and a contact workflow.

![Behgaman Nava homepage](public/hopepage.png)

### Administration dashboard

The protected dark-themed dashboard provides business metrics, charts, unread-message visibility, and complete content management workflows.

![Behgaman Nava administration dashboard](public/adminpanel.png)

## Key Features

### Public experience

- Fully responsive Persian **RTL** interface
- Dynamic product catalogue with debounced search and category filtering
- Service showcase managed directly from the admin panel
- Contact form with validation, feedback states, and abuse protection
- SEO-focused page metadata and server-rendered content
- Optimized JPEG, PNG, and WebP image delivery

### Admin experience

- Credential-based authentication with protected routes and JWT sessions
- Dashboard KPIs, recent activity summaries, and data visualizations
- Complete CRUD workflows for products, categories, and services
- Secure image uploads with MIME type, file-size, and path validation
- Contact inbox with unread/read status management
- Responsive sidebar and mobile navigation

### Engineering and operations

- Feature-oriented, layered architecture with explicit query and use-case boundaries
- Schema validation and predictable, serializable Server Action results
- Bcrypt password hashing and authorization checks at every mutation boundary
- Upstash Redis rate limiting for authentication and public contact submissions
- Centralized error mapping with production monitoring through Sentry
- Unit, API, integration, and browser-based end-to-end test suites
- Multi-stage Docker image, health checks, persistent volumes, and automated migrations
- Quality-gated GitHub Actions pipeline for linting, testing, production builds, and zero-touch VPS deployment

## Architecture

The codebase groups business capabilities by feature while keeping shared infrastructure isolated:

```text
Browser
   │
   ├── Public pages ───── Products, services, search, contact
   │
   └── Protected admin ─ Dashboard, CRUD workflows, inbox
             │
             ▼
     Server Actions / Route Handlers
             │
     Validation & Authorization
             │
         Use Cases / Queries
             │
             ▼
       Prisma + PostgreSQL
```

This structure keeps UI concerns separate from application rules and persistence. Expected domain errors are converted into safe client-facing results, while unexpected production failures are reported centrally without exposing internal details.

## Technology Stack

| Area | Technologies |
| --- | --- |
| Framework | Next.js 16, React 19, App Router, Server Components, Server Actions |
| Language | TypeScript 5 |
| UI | Tailwind CSS 4, Base UI, shadcn/ui, Framer Motion, Lucide Icons |
| Forms & validation | React Hook Form, Zod schemas |
| Data | PostgreSQL 16, Prisma ORM 7, Prisma PostgreSQL adapter |
| Authentication | Auth.js v5, JWT sessions, bcrypt |
| Infrastructure | Docker, Docker Compose, GitHub Actions |
| Reliability | Sentry, Upstash Redis, health checks, structured error handling |
| Testing | Vitest, Playwright, real PostgreSQL integration tests |

## CI/CD Pipeline

The repository includes a production CI/CD workflow in [`.github/workflows/pipeline.yml`](.github/workflows/pipeline.yml). Every pull request and push to `main` passes through the same reproducible quality gate before it can reach production:

```text
Pull request / push to main
             │
             ▼
 npm ci → Prisma generate → ESLint
             │
             ▼
 Unit & API tests → PostgreSQL integration tests
             │
             ▼
 Optimized Next.js build → Docker images built on GitHub
             │
             ▼  main only, after all checks pass
 Verified image artifact transferred to VPS over SSH
             │
             ▼
 Docker load (no VPS build) → migration → health checks → HTTP smoke test
```

The deployment job is protected by the GitHub `production` environment and repository secrets. It uses a dedicated SSH identity and verified `known_hosts`, builds and validates the multi-stage images on GitHub, transfers the immutable image bundle to the server, and starts it with `--no-build`. The existing application stays online while the bundle is transferred and loaded. Deployment then waits for PostgreSQL, migrations, and the application to become healthy before verifying `/api/health`. GitHub Actions concurrency also cancels superseded runs, preventing stale commits from being deployed after newer ones.

Browser-based Playwright scenarios remain available as a separate local/pre-release suite because they require an isolated seeded environment; the CI quality gate itself runs deterministic unit, API, and real-database integration tests plus the production build.

## Getting Started

### Prerequisites

- Node.js 24+
- npm
- Docker Engine with Docker Compose
- An Upstash Redis database for rate-limited flows

### 1. Clone and install

```bash
git clone git@github.com:rrealmrezarajabi/behgamannava.git
cd behgamannava
npm ci
```

### 2. Configure the environment

```bash
cp .env.example .env
```

Complete the required values in `.env`:

```dotenv
POSTGRES_DB=behgamannava
POSTGRES_USER=behgamannava_app
POSTGRES_PASSWORD=your-secure-database-password

DATABASE_URL=postgresql://behgamannava_app:your-secure-database-password@localhost:5432/behgamannava

AUTH_SECRET=your-random-auth-secret
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your-secure-admin-password

UPSTASH_REDIS_REST_URL=your-upstash-rest-url
UPSTASH_REDIS_REST_TOKEN=your-upstash-rest-token

STORAGE_DRIVER=local
STORAGE_LOCAL_DIRECTORY=./public/uploads
STORAGE_PUBLIC_BASE_URL=/uploads
```

Generate a strong `AUTH_SECRET` with:

```bash
openssl rand -hex 32
```

### 3. Prepare the database

```bash
docker compose up -d --wait postgres
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
```

The seed command creates the administrator account from your environment variables and adds sample catalogue content.

### 4. Start development

```bash
npm run dev
```

Open the public website at [http://localhost:3000](http://localhost:3000) and the admin sign-in page at [http://localhost:3000/login](http://localhost:3000/login).

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Run the production server |
| `npm run lint` | Run ESLint across the codebase |
| `npm test -- --run` | Run unit, action, and API tests once |
| `npm run test:integration` | Run integration tests against an isolated PostgreSQL database |
| `npm run test:e2e` | Run end-to-end scenarios in Chromium |
| `npm run test:ui` | Open the Vitest user interface |

## Testing Strategy

The automated test suite validates behavior at four complementary levels:

- **Unit tests** cover validation, authentication, slug generation, storage safety, rate-limit behavior, and error mapping.
- **Action and API tests** verify authorization boundaries and stable server response contracts.
- **Integration tests** exercise real Prisma operations, PostgreSQL constraints, queries, and file lifecycle behavior.
- **End-to-end tests** validate sign-in, content management, image upload, customer enquiries, persistence, and cleanup in a real browser.

Before running end-to-end tests for the first time, install Playwright's Chromium build:

```bash
npx playwright install chromium
npm run test:e2e
```

Integration and local E2E suites use the isolated `postgres_test` service on port `5433`; they never need to modify the development database. See the [complete testing guide](docs/TESTING.md) for test architecture, isolation rules, and troubleshooting.

## Production Deployment

The production application is available at **[https://behgamannava.ir](https://behgamannava.ir)**. It runs on a VPS behind an HTTPS reverse proxy, with a multi-stage, non-root Docker image and Docker Compose services for PostgreSQL, migrations, seeding, and Next.js. The setup includes persistent database and upload volumes, service dependency health checks, an optimized standalone build, and an automated GitHub Actions deployment job.

Production releases are intentionally ordered: PostgreSQL must become healthy, migrations must complete successfully, and only then may the application start. A failed quality check, build, migration, container health check, or final HTTP smoke test stops the pipeline instead of reporting a successful deployment.

The automated workflow builds Docker images on GitHub and never runs `npm ci` or `next build` on the VPS. The following build command is only for a manual/local production simulation:

```bash
docker compose --env-file .env.production -f compose.prod.yml up -d --build --wait
docker compose --env-file .env.production -f compose.prod.yml --profile seed run --rm seed
curl --fail http://127.0.0.1:3000/api/health
```

For VPS provisioning, HTTPS, CI/CD secrets, backups, restoration, and rollback procedures, follow the [production deployment guide](docs/DEPLOYMENT.md).

## Project Structure

```text
app/                 Next.js routes, layouts, API handlers, and error boundaries
components/          Reusable UI, motion, layout, and shared components
features/            Feature modules with components, actions, queries, and use cases
shared/              Authentication, database, storage, rate limiting, and errors
prisma/              Schema, migrations, and idempotent seed data
tests/               Unit setup, integration suites, E2E specs, and test utilities
docs/                Architecture, testing, error handling, and deployment guides
.github/workflows/    Continuous integration and deployment pipeline
```

## Engineering Documentation

- [Testing strategy and commands](docs/TESTING.md)
- [Error handling and observability](docs/ERROR_HANDLING.md)
- [Production deployment, backup, and rollback](docs/DEPLOYMENT.md)
- [Dark interface design system](docs/BEHGAMAN_DESIGN_SYSTEM_v2_DARK.md)

---

<div align="center">
  Built as an end-to-end demonstration of maintainable full-stack engineering—from product UX and application architecture to testing and production operations.
</div>
