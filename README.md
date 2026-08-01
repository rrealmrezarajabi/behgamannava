# بهگامان نواگستر صبا

وب‌سایت عمومی و پنل مدیریت مبتنی بر Next.js، PostgreSQL و Prisma.

راهنمای کامل اجرای local، تست، Docker، production، CI/CD، backup و rollback در
[`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) قرار دارد.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## End-to-end tests

Install Playwright's Chromium browser once:

```bash
npx playwright install chromium
```

Make sure `.env` contains `ADMIN_USERNAME` and `ADMIN_PASSWORD`. Then run:

```bash
npm run test:e2e
```

Playwright starts `postgres_test`, migrates and seeds the isolated test database,
clears the E2E upload directory, and starts the Next.js development server
automatically. Set `PLAYWRIGHT_BASE_URL` to run the tests against an
already-running deployment instead.

راهنمای کامل فارسی تست‌ها، معماری تست و روش اجرای هر مجموعه در
[`docs/TESTING.md`](docs/TESTING.md) قرار دارد.
