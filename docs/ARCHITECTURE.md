# Behgaman — Final Architecture and Implementation Specification

## 1. Project Goal

Rebuild the Behgaman website as a single Next.js application with:

- Public product and service pages
- Admin dashboard
- Single-admin authentication
- Product, service, and category management
- Image upload to object storage
- Contact form and message management
- Automated tests
- CI/CD
- Error monitoring
- Baseline security and SEO



---

## 2. Technology Stack

| Area               | Choice                                                               |
| ------------------ | -------------------------------------------------------------------- |
| Framework          | Next.js App Router                                                   |
| Language           | TypeScript with `strict: true`                                       |
| UI                 | React + Tailwind CSS                                                 |
| UI primitives      | shadcn/ui                                                            |
| Forms              | react-hook-form                                                      |
| Validation         | Zod                                                                  |
| Database           | PostgreSQL                                                           |
| ORM                | Prisma                                                               |
| Authentication     | Auth.js Credentials Provider                                         |
| Password hashing   | bcrypt                                                               |
| Object storage     | \| File storage \| Local filesystem with persistent Docker volume \| |
| Rate limiting      | Upstash Redis                                                        |
| Unit testing       | Vitest                                                               |
| End-to-end testing | Playwright                                                           |
| Error monitoring   | Sentry                                                               |
| Deployment         | VPS + Docker Compose                                                 |
| CI/CD              | GitHub Actions                                                       |

---

## 3. Project Scope

### 3.1 Public Website

- Home page
- Product listing
- Product detail page by `slug`
- Service listing
- Service detail page by `slug`
- Contact page
- Custom 404 page
- Custom error page
- Metadata
- Sitemap
- Robots file
- Organization JSON-LD

### 3.2 Admin Panel

- Admin login
- Dashboard counts
- Product CRUD
- Service CRUD
- Category CRUD
- Contact message listing
- Contact message status updates
- Image upload
- Image replacement
- Image deletion
- Protection for all `/admin/*` routes

### 3.3 Out of Scope

- Internationalization
- Public user registration
- Multiple roles or permissions
- Advanced search
- Reviews or comments
- Microservices
- GraphQL
- Custom analytics dashboard
- General-purpose Redis caching

---

## 4. Architecture

The project uses a feature-based architecture.

```text
UI / Server Component
        │
        ├── Read → Feature Query → Prisma
        │
        └── Write → Server Action / Route Handler
                         │
                         ▼
                     Use Case
                         │
                         ▼
                       Prisma
```

### Architecture Rules

1. Each business feature lives under `src/features/<feature>`.
2. Prisma is only used inside `server/queries` and `server/use-cases`.
3. Server Components call feature queries directly for read operations.
4. Data mutations use Server Actions.
5. Route Handlers are only used when an HTTP endpoint is required.
6. Route Handlers and Server Actions must remain thin.
7. All mutation input must be validated with Zod on the server.
8. The term `service` must not be used as an architectural layer name.
9. Business operations must be implemented as use cases.
10. Browser-side endpoint calls must live in `*.client.ts` files.
11. Internal server-side reads must not make HTTP requests to the application API.
12. Shared code must only be placed in shared folders when it is used by more than one feature.

---

## 5. Folder Structure

```text
behgaman/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
│
├── public/
│
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── page.tsx
│   │   │   ├── products/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [slug]/page.tsx
│   │   │   ├── services/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [slug]/page.tsx
│   │   │   └── contact/page.tsx
│   │   │
│   │   ├── admin/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   ├── products/
│   │   │   ├── services/
│   │   │   ├── categories/
│   │   │   └── messages/
│   │   │
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/route.ts
│   │   │   └── uploads/route.ts
│   │   │
│   │   ├── error.tsx
│   │   ├── not-found.tsx
│   │   ├── layout.tsx
│   │   ├── robots.ts
│   │   └── sitemap.ts
│   │
│   ├── features/
│   │   ├── products/
│   │   │   ├── actions/
│   │   │   │   └── product.actions.ts
│   │   │   ├── components/
│   │   │   ├── schemas/
│   │   │   │   └── product.schema.ts
│   │   │   ├── server/
│   │   │   │   ├── queries/
│   │   │   │   │   ├── get-products.ts
│   │   │   │   │   └── get-product-by-slug.ts
│   │   │   │   └── use-cases/
│   │   │   │       ├── create-product.ts
│   │   │   │       ├── update-product.ts
│   │   │   │       └── delete-product.ts
│   │   │   ├── types/
│   │   │   └── index.ts
│   │   │
│   │   ├── services/
│   │   │   ├── actions/
│   │   │   ├── components/
│   │   │   ├── schemas/
│   │   │   ├── server/
│   │   │   │   ├── queries/
│   │   │   │   └── use-cases/
│   │   │   ├── types/
│   │   │   └── index.ts
│   │   │
│   │   ├── categories/
│   │   ├── contact/
│   │   └── auth/
│   │
│   ├── components/
│   │   ├── ui/
│   │   └── layout/
│   │
│   ├── shared/
│   │   ├── auth/
│   │   │   └── auth.ts
│   │   ├── db/
│   │   │   └── prisma.ts
│   │   ├── errors/
│   │   ├── mail/
│   │   ├── rate-limit/
│   │   ├── storage/
│   │   └── utils/
│   │
│   └── proxy.ts
│
├── tests/
│   ├── unit/
│   └── e2e/
│
├── .github/
│   └── workflows/
│       └── ci.yml
├── Dockerfile
├── docker-compose.yml
├── next.config.ts
├── package.json
└── tsconfig.json
```

---

## 6. Naming Conventions

| Responsibility | Naming Pattern |
|---|---|
| Read query | `get-products.ts` |
| Business mutation | `create-product.ts` |
| Server Action | `product.actions.ts` |
| Zod schema | `product.schema.ts` |
| Browser API client | `products.client.ts` |
| React component | `product-form.tsx` |
| Type definitions | `product.types.ts` |
| Prisma singleton | `prisma.ts` |

Files such as `service.service.ts` are not allowed.

---

## 7. Data Model

```prisma
model Category {
  id        String    @id @default(cuid())
  name      String
  slug      String    @unique
  products  Product[]
  services  Service[]
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
}

model Product {
  id          String   @id @default(cuid())
  title       String
  slug        String   @unique
  description String
  imageKey    String
  categoryId  String
  category    Category @relation(
    fields: [categoryId],
    references: [id],
    onDelete: Restrict
  )
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([categoryId])
}

model Service {
  id          String   @id @default(cuid())
  title       String
  slug        String   @unique
  description String
  imageKey    String
  categoryId  String
  category    Category @relation(
    fields: [categoryId],
    references: [id],
    onDelete: Restrict
  )
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([categoryId])
}

model User {
  id           String   @id @default(cuid())
  username     String   @unique
  passwordHash String
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}

model ContactMessage {
  id        String        @id @default(cuid())
  name      String
  email     String
  message   String
  status    MessageStatus @default(NEW)
  createdAt DateTime      @default(now())
  updatedAt DateTime      @updatedAt

  @@index([status])
  @@index([createdAt])
}

enum MessageStatus {
  NEW
  READ
  REPLIED
}
```

### Data Rules

- Product and service slugs must be unique.
- Categories referenced by products or services cannot be deleted.
- Store only `imageKey`, not the full image URL.
- Build public image URLs through the storage adapter.
- Store passwords only as hashes.
- Create the initial admin user through `prisma/seed.ts`.
- Do not use cascade deletion for categories.
- Never store absolute filesystem paths in the database.
- An `imageKey` must always be a normalized relative path such as `products/<uuid>.webp`.

---

## 8. Read Operations

Server Components must call feature queries directly.

```ts
import "server-only";

import { prisma } from "@/shared/db/prisma";

export async function getProducts() {
  return prisma.product.findMany({
    include: {
      category: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}
```

```tsx
import { getProducts } from "@/features/products/server/queries/get-products";

export default async function ProductsPage() {
  const products = await getProducts();

  return <ProductGrid products={products} />;
}
```

Do not call `/api/products` from a Server Component.

---

## 9. Mutation Pattern

Every mutation must follow this sequence:

1. Check the session.
2. Validate input with Zod.
3. Execute the use case.
4. Map expected errors to a safe response.
5. Revalidate affected paths or tags.
6. Return a typed result.

```ts
"use server";

import { revalidatePath } from "next/cache";

import { auth } from "@/shared/auth/auth";
import { createProductSchema } from "../schemas/product.schema";
import { createProduct } from "../server/use-cases/create-product";

export async function createProductAction(input: unknown) {
  const session = await auth();

  if (!session?.user) {
    return {
      success: false,
      error: "UNAUTHORIZED",
    };
  }

  const parsed = createProductSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error: "VALIDATION_ERROR",
      fields: parsed.error.flatten().fieldErrors,
    };
  }

  const product = await createProduct(parsed.data);

  revalidatePath("/admin/products");
  revalidatePath("/products");

  return {
    success: true,
    data: product,
  };
}
```

Use cases must remain independent from HTTP and React.

```ts
import "server-only";

import { prisma } from "@/shared/db/prisma";
import { ProductSlugAlreadyExistsError } from "@/shared/errors";

export async function createProduct(input: CreateProductInput) {
  const duplicate = await prisma.product.findUnique({
    where: {
      slug: input.slug,
    },
    select: {
      id: true,
    },
  });

  if (duplicate) {
    throw new ProductSlugAlreadyExistsError();
  }

  return prisma.product.create({
    data: input,
  });
}
```

---

## 10. Validation Rules

### Product and Service

- `title`: required, 2–120 characters
- `slug`: required, lowercase, URL-safe
- `description`: required
- `categoryId`: required
- `imageKey`: required

### Category

- `name`: required, 2–80 characters
- `slug`: required, lowercase, URL-safe

### Contact Message

- `name`: required
- `email`: valid email address
- `message`: 10–3000 characters

Client-side validation is only for user experience. Server-side validation is mandatory.

---

## 11. Authentication and Authorization

- Use Auth.js with the Credentials Provider.
- Authenticate with `username` and `password`.
- Verify passwords with bcrypt.
- Store sessions in secure, `httpOnly` cookies.
- Protect `/admin/*` with middleware.
- Recheck authentication inside all sensitive Server Actions and Route Handlers.
- Do not send sensitive user fields to Client Components.
- Redirect authenticated users away from the login page.
- Do not use a role system while the application has only one admin type.

---

## 12. Image Upload

Upload flow:

```text
Admin Form
   │
   ├── Send multipart/form-data to the application
   ├──Validate authentication, MIME type, and file size
   └── Generate the image key on the server
   └──Write the file through the storage adapter
   └──Submit/store imageKey in the database
```

### Storage Strategy

The application uses local filesystem storage.

- Development files are stored under the configured local upload directory.
- Production files are stored in a persistent Docker volume mounted into the application container.
- Uploaded files must never be stored only in the container's writable layer.
- The database stores only `imageKey`, never an absolute filesystem path or full URL.
- Public image URLs are built through the storage adapter.

### Upload Rules

- Allowed MIME types:
    - `image/jpeg`
    - `image/png`
    - `image/webp`
- Maximum file size: 5 MB.
- Generate object keys on the server.
- Derive the file extension from the validated MIME type.
- Only authenticated admins can upload files.
- Apply rate limiting to the upload endpoint.
- Do not trust the original filename.
- Prevent path traversal by never using user-provided paths.
- Write files only inside the configured upload directory.
- Store only the resulting `imageKey`.

### Image Replacement

When replacing an image:

1. Upload the new image.
2. Update the database record.
3. Delete the old image.

If the database update fails, delete the newly uploaded file.

### Image Deletion

Deleting a product or service must also delete its stored image.

A missing file during cleanup must not prevent deletion of the related database record, but unexpected filesystem errors must be reported.

---

## 13. Contact Form

Contact form flow:

```text
Contact Form
   │
   ├── Zod validation
   ├── Rate limiting
   ├── Store ContactMessage in PostgreSQL
   └── Send notification email
```

The database is the source of truth. Email failure must not remove or invalidate the stored message.

---

## 14. Error Handling

Use explicit application errors:

```text
UnauthorizedError
ValidationError
NotFoundError
ProductSlugAlreadyExistsError
ServiceSlugAlreadyExistsError
CategoryInUseError
StorageError
```

### Error Rules

- Never expose raw Prisma errors to the client.
- Convert expected errors into typed action results.
- Report unexpected errors to Sentry.
- Do not expose stack traces in production.
- Do not log passwords, tokens, secrets, or full session objects.
- Error pages must show safe user-facing messages only.

---

## 14.5 Error Handling Contract
 
### Principle
 
Errors are typed, thrown from use cases, caught in Server Actions, and converted into a plain serializable result. Client code never receives a raw Error object or a raw Prisma error.
 
### 1. Error Classes
 
```ts
// shared/errors/index.ts
export class AppError extends Error {
  constructor(message: string, public code: string) {
    super(message);
  }
}
 
export class ValidationError extends AppError {
  constructor(message = "Invalid input") {
    super(message, "VALIDATION_ERROR");
  }
}
 
export class UnauthorizedError extends AppError {
  constructor() {
    super("Not authorized", "UNAUTHORIZED");
  }
}
 
export class NotFoundError extends AppError {
  constructor(entity: string) {
    super(`${entity} not found`, "NOT_FOUND");
  }
}
 
export class ProductSlugAlreadyExistsError extends AppError {
  constructor() {
    super("Slug already exists", "PRODUCT_SLUG_EXISTS");
  }
}
 
export class ServiceSlugAlreadyExistsError extends AppError {
  constructor() {
    super("Slug already exists", "SERVICE_SLUG_EXISTS");
  }
}
 
export class CategoryInUseError extends AppError {
  constructor() {
    super("Category is in use", "CATEGORY_IN_USE");
  }
}
 
export class StorageError extends AppError {
  constructor(message = "Storage operation failed") {
    super(message, "STORAGE_ERROR");
  }
}
```
 
Use cases throw these. They never catch them — catching happens only in the Server Action layer.
 
### 2. Server Action Result Type
 
Every Server Action returns this shape, never throws to the client, and never leaks a raw Prisma or unknown error:
 
```ts
// shared/types/action-result.ts
export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; code: string; message: string; fieldErrors?: Record<string, string[]> };
```
 
### 3. Server Action Implementation
 
```ts
// features/products/actions/product.actions.ts
"use server";
 
import * as Sentry from "@sentry/nextjs";
import { auth } from "@/shared/auth/auth";
import { productSchema } from "../schemas/product.schema";
import { createProduct } from "../server/use-cases/create-product";
import { AppError, UnauthorizedError } from "@/shared/errors";
import type { ActionResult } from "@/shared/types/action-result";
 
export async function createProductAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const session = await auth();
  if (!session) {
    return { success: false, code: "UNAUTHORIZED", message: "Not authorized" };
  }
 
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      code: "VALIDATION_ERROR",
      message: "Invalid input",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }
 
  try {
    const product = await createProduct(parsed.data);
    return { success: true, data: { id: product.id } };
  } catch (err) {
    if (err instanceof AppError) {
      return { success: false, code: err.code, message: err.message };
    }
    Sentry.captureException(err);
    return { success: false, code: "UNKNOWN_ERROR", message: "Something went wrong" };
  }
}
```

 
### 4. Client Usage
 
```tsx
async function onSubmit(values: ProductFormValues) {
  const result = await createProductAction(values);
 
  if (!result.success) {
    if (result.code === "PRODUCT_SLUG_EXISTS") {
      form.setError("slug", { message: result.message });
      return;
    }
    if (result.fieldErrors) {
      for (const [field, messages] of Object.entries(result.fieldErrors)) {
        form.setError(field as keyof ProductFormValues, { message: messages[0] });
      }
      return;
    }
    toast.error(result.message);
    return;
  }
 
  toast.success("Product saved");
}
```
 
### Rules
 
1. Use cases throw typed `AppError` subclasses; they never return `{success, ...}` objects themselves.
2. Server Actions are the only layer that catches errors and converts them to `ActionResult`.
3. Any error that is not an instance of `AppError` is unexpected: report it to Sentry, and return a generic `UNKNOWN_ERROR` message to the client. Never forward the raw error message or stack trace.
4. Route Handlers (auth, upload) follow the same contract but return an HTTP response instead of an `ActionResult`, using the same error codes in the JSON body.
5. Field-level errors always use `fieldErrors: Record<string, string[]>` matching Zod's `flatten().fieldErrors` shape, so the client can map them directly onto RHF via `form.setError`.

---

## 15. UI and Design System

### Shared UI Components

Place reusable primitives under `src/components/ui`:

- Button
- Input
- Textarea
- Select
- Dialog
- AlertDialog
- Card
- Badge
- Table
- FormField
- Skeleton
- Toast

### UI Rules

- Mobile-first layout
- Loading states for all lists and forms
- Empty states for all tables and grids
- Inline validation errors
- Disable submit buttons while pending
- Confirmation dialog before destructive actions
- Toast feedback for successful and failed actions
- Meaningful `alt` text for images
- `aria-label` for icon-only buttons
- Full keyboard accessibility
- Use design tokens for colors, spacing, radius, and typography
- Avoid unnecessary arbitrary Tailwind values

---

## 16. SEO and Performance

- Use `next/image`.
- Use Server Components by default.
- Use Client Components only for interaction.
- Implement `generateMetadata` for detail pages.
- Add `sitemap.ts`.
- Add `robots.ts`.
- Add Organization JSON-LD.
- Prefer WebP images.
- Add pagination only when a list exceeds 20 items.
- Run Lighthouse before release.
- Target at least 85 for:
  - Performance
  - Accessibility
  - Best Practices
  - SEO

---

## 16.5 Caching Strategy
 
### Principle
 
Only public read paths are cached. Admin reads always hit the database directly, since the admin must always see the latest state.
 
### What Gets Cached
 
| Query | Cache | Tag | Revalidate |
|---|---|---|---|
| `getProducts` | Yes | `products` | 300s |
| `getProductBySlug` | Yes | `products` | 300s |
| `getServices` | Yes | `services` | 300s |
| `getServiceBySlug` | Yes | `services` | 300s |
| `getCategories` (public) | Yes | `categories` | 3600s |
| Any admin query | No | — | — |
 
### Implementation Pattern
 
Wrap public feature queries with `unstable_cache` and tag them by resource:
 
```ts
// features/products/server/queries/get-products.ts
import "server-only";
import { unstable_cache } from "next/cache";
import { prisma } from "@/shared/db/prisma";
 
export const getProducts = unstable_cache(
  async () => {
    return prisma.product.findMany({
      include: { category: true },
      orderBy: { createdAt: "desc" },
    });
  },
  ["products-list"],
  { tags: ["products"], revalidate: 300 }
);
```
 
Admin queries stay uncached (plain async function, no wrapper):
 
```ts
// features/products/server/queries/get-products-admin.ts
import "server-only";
import { prisma } from "@/shared/db/prisma";
 
export async function getProductsAdmin() {
  return prisma.product.findMany({
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });
}
```
 
### Invalidation
 
Every use case that mutates a resource must revalidate the matching tag after a successful write:
 
```ts
// features/products/server/use-cases/create-product.ts
import "server-only";
import { revalidateTag } from "next/cache";
import { prisma } from "@/shared/db/prisma";
 
export async function createProduct(data: ProductFormValues) {
  const product = await prisma.product.create({ data });
  revalidateTag("products");
  return product;
}
```
 
The same applies to `update-product.ts` and `delete-product.ts`. If a product mutation also affects category counts shown publicly, revalidate `categories` too.
 
### Rules
 
1. Never cache admin reads.
2. Every use case that writes to a cached resource must call `revalidateTag` for that resource before returning.
3. Cache tags are named after the resource (plural), not the operation.
4. Do not introduce a general-purpose cache (Redis, etc.) for this — `unstable_cache` + tags is sufficient at this scale, per the out-of-scope rule against general Redis caching.
5. Detail pages (`[slug]`) and list pages share the same tag, so a single mutation invalidates both correctly.
---

## 17. Rate Limiting

Rate limiting is required for:

- Login
- Image upload requests
- Contact form submissions

Build rate-limit keys from the request IP and operation type.

---

## 18. Testing

### Unit Tests with Vitest

- Reject duplicate product slugs.
- Reject duplicate service slugs.
- Reject deletion of categories that are in use.
- Validate contact form input.
- Verify authorization for admin mutations.
- Verify storage cleanup when a database mutation fails.
- Reject unsupported image MIME types.
- Reject images larger than 5 MB.
- Prevent path traversal in image keys.
- Delete the old image after a successful replacement.
- Preserve the old image if uploading the new image fails.
- Build the correct public URL from an imageKey.

Use one testing strategy consistently:

- Mock Prisma for isolated unit tests, or
- Use a dedicated test database

Do not mix both approaches without a clear reason.

### End-to-End Tests with Playwright

1. Admin can log in with valid credentials.
2. Invalid login is rejected.
3. Admin can create a product with an image.
4. The new product appears on the public website.
5. An in-use category cannot be deleted.
6. A contact message can be submitted successfully.

---

## 19. CI/CD

### Pull Request Workflow

1. Install dependencies.
2. Run ESLint.
3. Run `tsc --noEmit`.
4. Run unit tests.
5. Run the production build.

### Main Branch Deployment

1. Build the Docker image.
2. Connect to the VPS through SSH.
3. Run database migrations.
4. Run `docker compose up -d --build`.
5. Verify the health check.

All generated migrations must be committed to the repository.

---

## 20. Docker and Deployment

Docker Compose services:

```text
app
postgres
```
### Persistent Upload Storage

The application upload directory must be mounted as a persistent Docker volume.

Example:



```yaml
services:
  app:
    volumes:
      - uploads_data:/app/storage/uploads

volumes:
  uploads_data:
````

Uploaded files must survive application container rebuilds and replacements.

The upload volume must be included in the production backup strategy.

- Object storage
- Redis
- Sentry
- Email delivery

### Deployment Rules

- Run the application as a non-root user.
- Never commit environment files.
- Use a persistent volume for PostgreSQL.
- Define health checks for the application and database.
- Run `prisma migrate deploy` in production.
- Never run `prisma migrate dev` in production.
-  Use a persistent volume for uploaded files.
- Back up the uploaded-file volume together with PostgreSQL.
- Ensure the application user has read and write permission on the upload directory.

---

## 21. Environment Variables

```env
DATABASE_URL=
AUTH_SECRET=

ADMIN_USERNAME=
ADMIN_PASSWORD=

STORAGE_DRIVER=local
STORAGE_LOCAL_DIRECTORY=./storage/uploads
STORAGE_PUBLIC_BASE_URL=/uploads

UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

MAIL_API_KEY=
MAIL_FROM=
MAIL_TO=

SENTRY_DSN=
```

`ADMIN_PASSWORD` is only used by the seed script. The application stores only its hash.

---

## 22. Security Checklist

- [ ] TypeScript strict mode is enabled.
- [ ] All server input is validated with Zod.
- [ ] Passwords are hashed.
- [ ] All admin mutations verify the session.
- [ ] Middleware protects `/admin/*`.
- [ ] Upload MIME type and size are validated.
- [ ] Rate limiting is enabled.
- [ ] Security headers are configured.
- [ ] Secrets are not committed.
- [ ] Internal errors are not exposed to clients.
- [ ] Production cookies use `secure`.
- [ ] Dependency auditing runs in CI.
- [ ]  Original filenames are never used as storage paths.
- [ ] Upload keys are generated on the server.
- [ ] Path traversal outside the upload directory is prevented.
- [ ] The upload directory is not executable.
- [ ] The production upload directory uses persistent storage.

---

## 23. Implementation Order

1. [x] Set up Next.js, TypeScript, ESLint, Tailwind CSS, and shadcn/ui.
2. [x] Set up PostgreSQL and Prisma.
3. [x] Create the schema, migration, and seed script.
4. [x] Configure Auth.js and protect the admin area.
5. [x] Build the shared design system.
6. [x] Implement the category feature.
7. [ ] Implement the product feature.
8. [ ] Implement the service feature.
9. [ ] Implement the public pages.
10. [ ] Implement image uploads.
11. [ ] Implement the contact form and message management.
12. [ ] Add rate limiting.
13. [ ] Add unit and end-to-end tests.
14. [ ] Add Sentry.
15. [ ] Add SEO files and metadata.
16. [ ] Add Docker and GitHub Actions.
17. [ ] Deploy to the VPS.
18. [ ] Run Lighthouse and fix final issues.

---

## 24. Definition of Done

The project is complete when:

- All public pages are responsive.
- The admin can log in.
- Product CRUD is complete.
- Service CRUD is complete.
- Category CRUD is complete.
-  Images are uploaded through the authenticated application endpoint and stored in the configured persistent filesystem.
- In-use categories cannot be deleted.
- Contact messages are stored in PostgreSQL.
- Admin routes are inaccessible without authentication.
- Required unit tests pass.
- Required end-to-end tests pass.
- CI passes on pull requests.
- Deployment works through Docker Compose.
- Sentry is enabled.
- Metadata, sitemap, robots, and JSON-LD are present.
- TypeScript, ESLint, tests, and production build complete without errors.
