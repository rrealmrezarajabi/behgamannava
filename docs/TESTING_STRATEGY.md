# Testing Strategy

## 1. Executive Summary

This project has a reasonably testable feature-based structure: server actions validate input, use cases contain persistence logic, Prisma access is mostly isolated under `server/queries` and `server/use-cases`, and expected failures use a shared `ActionResult` contract. That separation is a good starting point. Test maturity, however, is currently at zero: there are no test dependencies, scripts, configuration files, test files, CI workflow, or test-database conventions.

The most important gaps are not broad UI coverage. They are the boundaries where authentication, persistence, and filesystem state meet:

- Category mutations in `features/category/actions/category.actions.ts` do not call `auth()`. Product, service, contact-admin, and upload mutations do. Protecting `/admin` pages in `proxy.ts` and `app/admin/layout.tsx` is not sufficient protection for independently callable server actions, so this needs both a code correction and a regression test.
- Product and service update/delete use cases change the database before deleting an old image. If `deleteFile()` fails, the action reports failure although the database mutation has already committed. Uploads also happen before form submission, with no cleanup endpoint for canceled forms or failed mutations. Tests should force these failures and establish the intended consistency/orphan-file policy.
- The upload route and local storage adapter enforce authentication, MIME allowlisting, size limits, generated keys, and path traversal protection. These are security-sensitive rules with several failure paths and currently no verification.
- Login and public contact submission depend on Upstash rate limits. Their actions need deterministic tests for allowed and blocked decisions, without making ordinary unit tests depend on the live Upstash service.
- Slugs are generated from Persian input and used as unique database keys. Empty generated slugs, concurrent duplicate writes, self-updates, and category foreign-key restrictions are meaningful regression risks.

The current testing level is not acceptable for a résumé project that presents authentication, an admin panel, file uploads, rate limiting, Prisma migrations, and CRUD as evidence of production-oriented engineering. A reviewer does not need a high coverage percentage, but should see that security boundaries and cross-resource mutations are understood.

The strongest signal would be:

1. A small integration suite proving every mutation rejects unauthenticated callers.
2. Real-PostgreSQL tests for category/product/service business rules and constraints.
3. Real-temporary-filesystem tests for storage safety, plus failure-injection tests for database/file consistency.
4. API tests for upload validation and action tests for login/contact rate limiting.
5. Three focused Playwright flows covering admin login and content management, public contact submission, and public product filtering.

There are no background jobs, queues, role hierarchies, payment flows, or complex client-side state stores in the repository. Tests should not be invented for those absent concerns.

## 2. Current Testing Setup

### Existing frameworks and tools

- `package.json` has only `dev`, `build`, `start`, and `lint` scripts.
- Neither Vitest nor Playwright is installed, despite both being named as planned technologies in `docs/ARCHITECTURE.md`.
- React Testing Library, a DOM test environment, test database utilities, and coverage tooling are not installed.
- `docker-compose.yml` provides PostgreSQL 16 and can be adapted for integration tests, but it currently defines a development database rather than an isolated test database.
- ESLint and TypeScript strict mode provide static checks, but they do not exercise runtime behavior.
- Sentry is configured through `instrumentation.ts`, `instrumentation-client.ts`, `sentry.server.config.ts`, and `sentry.edge.config.ts`; this is monitoring, not testing.

### Existing tests and configuration

- There are no `*.test.*` or `*.spec.*` files.
- There is no `tests/` directory.
- There is no `vitest.config.*`, `playwright.config.*`, Jest configuration, or equivalent.
- There is no test script in `package.json`.
- There is no `.github/workflows` CI configuration.
- Therefore, no application behavior is currently covered by automated tests.

### Important setup issues

- Integration tests will need a dedicated PostgreSQL database and must apply the migrations in `prisma/migrations/` before each suite or test run. Tests must never reuse the development `DATABASE_URL`.
- The generated Prisma client under `app/generated/prisma` is gitignored. Test setup must run Prisma generation before importing modules that reference it.
- `shared/db/prisma.ts`, `shared/auth/auth.ts`, `shared/rate-limit/limiter.ts`, and cached query modules create dependencies at import time. Tests will need environment variables set before module import and occasional module isolation/reset. This is manageable, but should be centralized in test setup instead of repeated in each file.
- Modules using `"server-only"` and `unstable_cache` need a test alias/mock for the server-only marker and Next cache functions. Tests should verify the callback's observable query behavior and invalidation calls, not Next.js's cache implementation.
- Upstash Redis and Sentry should not be contacted by the normal unit suite. Their adapters should be mocked at the action/reporting boundary. One optional environment smoke test is enough for deployed credentials.
- Filesystem tests should point `STORAGE_LOCAL_DIRECTORY` at a unique temporary directory and clean it after each test.
- Migration history includes changes that add required columns without backfills (`price` and `phone`) and removes the `REPLIED` enum value. A clean-database migration test is possible now; an upgrade test from populated historical states would require deliberate fixtures and decisions about supported upgrade paths.

## 3. Test Priorities

| Priority | Area | Relevant Files | Test Type | Why It Needs Testing | Important Scenarios |
| -------- | ---- | -------------- | --------- | -------------------- | ------------------- |
| P0 — Critical | Authentication, route protection, and mutation authorization | `shared/auth/auth.ts`; `features/auth/actions/auth.actions.ts`; `proxy.ts`; `app/admin/layout.tsx`; all `features/*/actions/*.ts`; `app/api/uploads/route.ts` | Integration, API, end-to-end | Authentication is the trust boundary for the entire admin panel. Category actions currently lack the authorization check used by the other admin mutations. | Valid/invalid credentials; guest/admin redirects; every admin mutation as guest and as admin; no side effects after denial; upload returns 401. |
| P0 — Critical | Product and service database/file lifecycle | `features/product/server/use-cases/{create-product,update-product,delete-product}.ts`; `features/service/server/use-cases/{create-service,update-service,delete-service}.ts`; `shared/storage/local-storage.ts`; `components/shared/image-upload.tsx` | Integration and unit failure-injection | Database rows and image files are changed in separate operations. A file deletion failure can occur after a database commit, while canceled/failed forms can leave uploaded files with no owning row. | Create; same-image update; replacement; deletion; missing row; duplicate slug; storage failure after DB change; missing/orphan image; foreign-key failure. |
| P0 — Critical | Upload API and local filesystem safety | `app/api/uploads/route.ts`; `shared/storage/local-storage.ts`; `components/shared/image-upload.tsx` | API, integration, component | Uploads accept untrusted input and write to disk. Authentication, maximum size, MIME handling, generated keys, path containment, and safe error responses need verification. | Guest upload; missing file; allowed/blocked MIME; 5 MB boundary; write failure; generated extension; traversal key; missing-file deletion; client fetch failure. |
| P1 — High value | Category and slug business rules | `lib/slug-generator.ts`; `features/category/server/use-cases/*.ts`; product/service create and update use cases; `prisma/schema.prisma` | Unit and integration | Persian transliteration feeds unique keys used in URLs and duplicate detection. Category deletion also relies on a database restriction translated from Prisma error `P2003`. | Persian/Latin normalization; whitespace/hyphens; empty result; duplicate create; self-update; conflicting update; concurrent duplicates; category in use. |
| P1 — High value | Contact submission and message administration | `features/contact/actions/contact.action.ts`; `features/contact/schemas/contact.schema.ts`; `features/contact/server/{queries,use-cases}/**`; `shared/rate-limit/get-client-ip.ts` | Integration, action, component, end-to-end | This is the main public write flow and contains validation, IP-based rate limiting, persistence, admin authorization, status changes, and deletion. | Valid Iranian mobile; trimmed values; invalid phone/message; rate-limit denial and reset text; default `NEW`; newest-first ordering; guest status/delete denial; invalid status/id; persistence failures. |
| P1 — High value | Server-action validation and safe error contract | `features/*/actions/*.ts`; `features/*/schemas/*.ts`; `shared/errors/to-action-result.ts`; `shared/errors/report-error.ts` | Unit and integration | Actions are remotely callable mutation boundaries. They must reject malformed input before side effects and must not leak Prisma, Auth.js, storage, or unknown errors. | Field errors; no use-case call on invalid input; expected `AppError`; invalid credentials; storage error reporting; generic error reporting; success DTO; correct path/tag invalidation. |
| P1 — High value | Public reads, category filtering, projections, and cache invalidation | `features/category/server/queries/*.ts`; `features/product/server/queries/*.ts`; `features/service/server/queries/*.ts`; `features/contact/server/queries/get-contact-messages-admin.ts`; mutation use cases and actions | Integration and end-to-end | Query projections shape every page, and stale data would make successful admin mutations appear broken. Product category filtering is a visible user feature. | Newest-first order; category relation/count; filter by slug; unknown slug; image URL mapping; nullable product description; correct invalidation after each mutation. |
| P2 — Useful but optional | Stateful client forms and upload widget | `components/shared/image-upload.tsx`; `features/auth/components/login-form.tsx`; create/update forms under `features/*/components/`; `features/contact/components/contact-message-status-badge.tsx` | Component | These components contain meaningful state transitions, server field-error mapping, object URL cleanup, and pending-state behavior, but the highest-value paths are also covered by focused end-to-end tests. | Server field error shown on correct input; non-field error alert; success reset/navigation; upload preview replacement/removal; duplicate status selection ignored. |
| P2 — Useful but optional | Migration and seed smoke tests | `prisma/migrations/**/migration.sql`; `prisma/seed.ts`; `prisma/schema.prisma` | Integration | A clean migration and repeatable seed are useful deployment checks. Populated historical upgrade behavior is currently unclear and may require migration changes rather than only tests. | Migrate empty database; seed twice; admin password hashes; category references exist; missing admin environment variables fail clearly. |
| P2 — Useful but optional | Error monitoring branch | `shared/errors/report-error.ts`; `app/global-error.tsx` | Unit/component | One small test can protect the production-versus-development reporting branch, but Sentry itself should not be retested. | Development logs; production captures; global error forwards the received error once. |
| No Test Needed | Presentational and generated UI infrastructure | `components/ui/*.tsx`; most `components/layout/*.tsx`; `components/motion/variants.ts`; `app/globals.css`; static page metadata | None | These files mostly style or compose framework primitives and contain no project-specific risky behavior. Rendering snapshots would be brittle and low-signal. | Rely on lint/type checks and the few end-to-end flows for integration confidence. |
| No Test Needed | Type/barrel/config-only modules | `features/*/types/**`; `features/*/index.ts`; `shared/types/**`; `postcss.config.mjs`; `components.json`; `lib/utils.ts` | None | Types disappear at runtime, barrels only re-export symbols, and `cn()` delegates directly to established libraries. | No direct automated tests. |

## 4. Detailed Test Recommendations

### Authentication, route protection, and mutation authorization

* **Relevant files:** `shared/auth/auth.ts`, `features/auth/actions/auth.actions.ts`, `features/auth/schemas/credentials.schema.ts`, `proxy.ts`, `app/admin/layout.tsx`, `features/category/actions/category.actions.ts`, `features/product/actions/product.actions.ts`, `features/service/actions/service.actions.ts`, `features/contact/actions/contact.action.ts`, `app/api/uploads/route.ts`
* **Code under test:** Credentials provider `authorize`, `loginAction`, `logOutAction`, `proxy`, `AdminLayout`, all create/update/delete/status server actions, and upload `POST`
* **Recommended test type:** Integration/action tests for server actions, direct API tests for `POST`, and a small Playwright authentication flow
* **Why testing is valuable:** The route middleware and admin layout protect pages, but server actions and route handlers are independent trust boundaries. Product, service, contact-admin, and upload code explicitly check a session; category actions do not. A test matrix across every mutation would catch the current inconsistency and prevent future features from relying only on UI visibility.
* **Scenarios to test:**

  * A known username and correct bcrypt password produce a session-capable user with the expected `id` and `name`.
  * Unknown username, malformed credentials, and incorrect password all fail without revealing which credential was wrong.
  * `loginAction` returns field errors for empty values, maps `CredentialsSignin` to `INVALID_CREDENTIALS`, and returns `/admin` on success.
  * An allowed login attempt calls `signIn`; a rate-limited attempt does not call `signIn` and returns a non-negative, rounded-up wait time.
  * A guest visiting `/admin` or a nested admin URL is redirected to `/login`; an authenticated visitor can continue.
  * An authenticated visitor to `/login` is redirected to `/admin`; a guest can view the page.
  * Each product, service, category, contact status/delete, and upload mutation rejects a missing session.
  * Authorization denial happens before validation, database access, filesystem access, cache invalidation, or revalidation.
  * Authenticated callers can reach validation/use-case execution.
  * `logOutAction` invokes `signOut` with `/login`.
  * Explicit regression: category create, update, and delete must return `UNAUTHORIZED` for a guest. These tests will fail against the repository as currently written and should not be weakened to match the defect.
* **What not to test:** Do not test Auth.js JWT encoding, cookie encryption, Credentials provider framework internals, `NextResponse.redirect` implementation, or every possible `/admin/*` string. One root and one nested route are sufficient for matcher behavior.
* **Suggested mocking strategy:** For action-level authorization tests, mock `auth()` and the use case, while keeping Zod validation real. Assert that unauthorized calls never reach the mocked use case. For credential behavior, use a real bcrypt hash and a test database user, but do not mock bcrypt's algorithm. For end-to-end tests, use one seeded test admin and real Auth.js cookies. Keep Upstash mocked in action tests.
* **Estimated effort:** Large

### Product and service database/file lifecycle

* **Relevant files:** `features/product/server/use-cases/create-product.ts`, `features/product/server/use-cases/update-product.ts`, `features/product/server/use-cases/delete-product.ts`, `features/service/server/use-cases/create-service.ts`, `features/service/server/use-cases/update-service.ts`, `features/service/server/use-cases/delete-service.ts`, `shared/storage/local-storage.ts`, `components/shared/image-upload.tsx`, `prisma/schema.prisma`
* **Code under test:** `createProduct`, `updateProduct`, `deleteProduct`, `createService`, `updateService`, `deleteService`, and the upload-to-form handoff
* **Recommended test type:** Real-PostgreSQL integration tests for normal behavior and database constraints; focused unit/integration failure-injection tests for storage errors
* **Why testing is valuable:** These use cases coordinate resources that cannot participate in the same Prisma transaction. Update writes the new database state and then deletes the old image. Delete removes the row and then removes the image. If filesystem deletion fails, the caller receives an error after the database has changed. Tests need to make this boundary visible and protect whichever compensation/idempotency policy the project adopts.
* **Scenarios to test:**

  * Creating a product/service generates and persists the expected slug and all submitted fields.
  * Product blank description is stored as `null`; a non-empty description is preserved.
  * Product creation with a nonexistent `categoryId` fails at the foreign-key boundary and leaves no product row.
  * Updating a missing product/service raises `NotFoundError` before attempting an update or image deletion.
  * Updating without changing `imageKey` does not delete the current file.
  * Replacing an image persists the new key and removes exactly the previous key.
  * Duplicate generated slug on create and update returns the feature-specific error.
  * Updating a record without changing its own slug is allowed.
  * Deleting returns only the deleted id and removes the corresponding image.
  * Deleting when the image file is already absent succeeds because `deleteFile` treats `ENOENT` as idempotent.
  * Force old-image deletion to fail during update and force image deletion to fail after row deletion. Assert the explicitly chosen final state and returned result. The current behavior is “database changed, action reports failure”; this should be documented as a defect unless that partial-success contract is deliberately accepted.
  * Upload an image and then cancel the create dialog, fail client/server validation, fail the database create, or replace the preview before submission. Define whether the unreferenced key is deleted immediately or collected later, then test that policy. The current repository has no upload-delete route or orphan cleanup job, so it cannot yet satisfy such an assertion.
  * Two concurrent creates with titles that generate the same slug leave at most one row. Verify how the database `P2002` race is converted for the client; the pre-query alone cannot guarantee the typed duplicate error.
  * Cache tag invalidation occurs only after the use case reaches its defined success state.
* **What not to test:** Do not assert Prisma's generated SQL, internal call ordering unrelated to consistency, `randomUUID()` randomness quality, or separate near-identical test matrices for every product/service field. Share behavioral cases where appropriate and retain feature-specific duplicate-error assertions.
* **Suggested mocking strategy:** Keep PostgreSQL and Prisma real for CRUD, foreign keys, unique constraints, and concurrency. Use a temporary filesystem for successful image operations. Mock only `deleteFile` when forcing precise failure timing; do not replace both Prisma and storage in the main integration suite.
* **Estimated effort:** Large

### Upload API and local filesystem safety

* **Relevant files:** `app/api/uploads/route.ts`, `shared/storage/local-storage.ts`, `components/shared/image-upload.tsx`
* **Code under test:** Upload `POST`, `saveFile`, `deleteFile`, and `getPublicUrl`; optionally `ImageUpload.uploadFile` behavior through the component
* **Recommended test type:** Direct route-handler API tests, real-temporary-filesystem integration tests, and a small component test for browser failure states
* **Why testing is valuable:** This is the only raw HTTP endpoint besides Auth.js and it handles attacker-controlled multipart input. The storage adapter includes valuable path traversal protection and error normalization. A mistake here could allow unauthorized writes, oversized files, unsafe paths, or leaked infrastructure errors.
* **Scenarios to test:**

  * A guest receives HTTP 401 with the safe `UNAUTHORIZED` body and `request.formData()` is not processed.
  * Missing `file` and a non-`File` form value return HTTP 400.
  * JPEG, PNG, and WebP files at or below 5 MB are accepted.
  * Unsupported MIME types and a file one byte over 5 MB return HTTP 400 and never call `saveFile`.
  * A successful upload returns an opaque `imageKey`, not an original client filename or absolute server path.
  * Each supported MIME type receives the correct `.jpg`, `.png`, or `.webp` extension and exact bytes are written under the configured upload directory.
  * Directory creation and file write failures become `StorageError`/HTTP 500 with no raw filesystem details in the response.
  * `deleteFile` rejects `../`, absolute-path, and nested traversal keys that escape the upload root.
  * Deleting an absent file succeeds; other unlink errors become `StorageError`.
  * `getPublicUrl` joins the configured public base and generated key consistently.
  * The client widget handles non-success JSON and network failure, clears its pending state, revokes the temporary object URL, and does not call `onChange`.
  * Replacing/removing a preview revokes the previous object URL once.
  * Removing a successfully uploaded preview currently only revokes the browser object URL; it does not delete the server file. Do not encode that leak as desired behavior. Add a cleanup assertion after an ownership/cleanup endpoint or garbage-collection policy is implemented.
  * The current route trusts the multipart MIME declaration and does not inspect file signatures. If signature validation is added, include spoofed-content cases; do not write a test that falsely claims the current implementation detects them.
  * The route contains a TODO for upload rate limiting. Add limit tests only when that behavior exists.
* **What not to test:** Do not test browser `FormData`, `Buffer.from`, Node path semantics, or Next.js JSON serialization in isolation. Do not use snapshots for response bodies.
* **Suggested mocking strategy:** In route tests, mock `auth()` and, for error mapping cases, `saveFile`. Test `saveFile` and `deleteFile` separately against a unique temporary directory with environment variables set before importing the module. In component tests, mock `fetch` and object URL methods; keep the component's state transitions real.
* **Estimated effort:** Medium

### Category and slug business rules

* **Relevant files:** `lib/slug-generator.ts`, `features/category/server/use-cases/create-category.ts`, `features/category/server/use-cases/update-category.ts`, `features/category/server/use-cases/delete-category.ts`, product/service create and update use cases, `prisma/schema.prisma`
* **Code under test:** `generateSlug`, `createCategory`, `updateCategory`, `deleteCategory`, and the duplicate-slug branches in product/service use cases
* **Recommended test type:** Table-driven unit tests for slug transformation and PostgreSQL integration tests for uniqueness/referential rules
* **Why testing is valuable:** Slugs are derived rather than entered, so many distinct user inputs can collide. They are unique database identifiers and public filter values. Category deletion also relies on a specific Prisma error being translated to `CategoryInUseError`.
* **Scenarios to test:**

  * Representative Persian names used by the project produce stable Latin slugs.
  * Latin case, leading/trailing whitespace, repeated spaces, punctuation, and repeated hyphens normalize consistently.
  * Unicode or punctuation-only names can pass the name-length schema but may generate an empty slug. Define the desired behavior, then test it; the current code can persist one empty slug.
  * Creating an already-used category slug throws `DuplicateSlugError` and creates no row.
  * Updating a category while retaining its own generated slug succeeds.
  * Updating to another category's slug throws `DuplicateSlugError`.
  * Deleting an unused category succeeds and invalidates category/product tags.
  * Deleting a category referenced by a product preserves both records and maps Prisma `P2003` to `CategoryInUseError`.
  * An unrelated Prisma failure is rethrown rather than mislabeled as “category in use.”
  * Concurrent creates that generate one slug are resolved by the database unique constraint and returned through a stable application error.
* **What not to test:** Do not exhaustively test the third-party `f2f` transliteration library. Keep a few domain-representative Persian examples plus this project's normalization pipeline. Do not assert exact Prisma query object shapes where final persisted behavior is sufficient.
* **Suggested mocking strategy:** No mocks for `generateSlug`. Use real PostgreSQL for unique and foreign-key cases. A single focused mocked-Prisma unit case is acceptable to prove that only `P2003` is translated, because reliably manufacturing arbitrary Prisma error subclasses through the database is unnecessary.
* **Estimated effort:** Medium

### Contact submission and message administration

* **Relevant files:** `features/contact/actions/contact.action.ts`, `features/contact/schemas/contact.schema.ts`, `features/contact/server/use-cases/create-contact-message.ts`, `features/contact/server/use-cases/update-contact-message-status.ts`, `features/contact/server/use-cases/delete-contact-message.ts`, `features/contact/server/queries/get-contact-messages-admin.ts`, `shared/rate-limit/get-client-ip.ts`, `features/contact/components/contact-message-status-badge.tsx`
* **Code under test:** `submitContactMessageAction`, `updateContactMessageStatusAction`, `deleteContactMessageAction`, the three use cases, `getContactMessagesAdmin`, and `getClientIp`
* **Recommended test type:** Action tests with a mocked limiter, PostgreSQL integration tests, one component behavior test, and one Playwright flow
* **Why testing is valuable:** This is the only unauthenticated data-creation flow. It accepts personal contact data, applies validation and an IP-based quota, and feeds an admin workflow that changes status and permanently deletes messages.
* **Scenarios to test:**

  * Valid `09` plus nine digits is accepted; invalid prefix, ASCII formatting characters, too few/many digits, and blank input are rejected.
  * Name and message are trimmed; message boundaries of 10 and 3000 characters are accepted and adjacent invalid lengths are rejected.
  * An allowed request persists exactly one message with database default status `NEW` and revalidates `/admin/messages`.
  * A blocked request does not validate or write and returns a rounded-up wait time based on `reset`.
  * A limiter reset at or before the current time does not produce misleading negative minutes; define and test a minimum display policy if this is corrected.
  * `getClientIp` chooses the first trimmed `x-forwarded-for` value and returns `"unknown"` when absent. Because the header is trusted, deployment must ensure an authoritative reverse proxy overwrites it; tests alone cannot establish that security property.
  * Contact messages are returned newest first with only the table projection.
  * Guest callers cannot update status or delete, and no Prisma/revalidation call occurs.
  * Only `NEW` and `READ` are accepted; update requires a CUID and reports validation errors for malformed ids/statuses.
  * Authenticated status changes persist and return the expected DTO.
  * Authenticated deletion removes only the requested message and returns its id.
  * Prisma failures are mapped to a generic safe action result and reported, without exposing contact content or query details.
  * In the status badge, selecting the current status or clicking during a pending transition does not send a second action.
* **What not to test:** Do not test the Upstash sliding-window algorithm, Redis protocol, dropdown primitive internals, table CSS, Persian date formatting library behavior, or every visual toast string.
* **Suggested mocking strategy:** Mock `contactFormRateLimit.limit` and the clock for deterministic action tests. Keep schemas real. Use PostgreSQL for persistence/default/order tests. Mock `auth()` only at action boundaries. A deployed smoke check may verify Upstash credentials separately, but it should not be required for the fast suite.
* **Estimated effort:** Medium

### Server-action validation and safe error contract

* **Relevant files:** `features/auth/actions/auth.actions.ts`, `features/category/actions/category.actions.ts`, `features/product/actions/product.actions.ts`, `features/service/actions/service.actions.ts`, `features/contact/actions/contact.action.ts`, all `features/*/schemas/*.ts`, `shared/errors/to-action-result.ts`, `shared/errors/report-error.ts`
* **Code under test:** All public server-action functions, Zod schemas at their boundary values, `toActionErrorResult`, and `reportUnexpectedError`
* **Recommended test type:** Unit tests for error mapping and schemas; action contract tests with mocked use cases; selected integration tests for real expected errors
* **Why testing is valuable:** These functions translate untrusted serialized input and internal exceptions into the only error contract the UI understands. Regressions can allow side effects on invalid input, leak infrastructure details, omit field errors, or show a failure after a successful mutation.
* **Scenarios to test:**

  * Each create/update/delete schema rejects non-object input, missing required fields, invalid ids, and field boundary violations.
  * Product price rejects non-numbers, fractions, zero, and negatives; a positive integer is preserved.
  * Optional product description trims when present and may be omitted.
  * Invalid action input returns `VALIDATION_ERROR` with field-specific errors and does not invoke the use case or revalidation.
  * Successful actions return only the documented DTO fields rather than full Prisma rows.
  * Category mutations revalidate `/`, `/products`, and `/admin/categories`; product mutations revalidate `/`, `/products`, and `/admin/products`; service mutations revalidate `/`, `/services`, and `/admin/services`; contact mutations revalidate `/admin/messages`.
  * Known `AppError` subclasses retain their safe code and message and are not reported as unexpected.
  * `StorageError` retains its safe result and is reported because it represents an infrastructure failure.
  * Auth.js `CredentialsSignin` maps to `INVALID_CREDENTIALS`; other Auth.js errors map to `AUTH_ERROR` and are reported.
  * Unknown and Prisma errors map to `UNKNOWN_ERROR`, are reported once, and do not expose the original message.
  * Development reporting uses `console.error`; production reporting uses `Sentry.captureException`.
* **What not to test:** Do not duplicate every Zod library behavior across every schema. Use boundary-value tables for repository-specific constraints. Do not assert error class constructor assignments or the static `ActionResult` type.
* **Suggested mocking strategy:** Keep Zod and error instances real. Mock feature use cases and Next cache APIs in action contract tests. Mock only `reportUnexpectedError`, `console.error`, and Sentry at their boundary. Use a few real integration cases to ensure Prisma errors actually travel through the same mapping.
* **Estimated effort:** Medium

### Public reads, category filtering, projections, and cache invalidation

* **Relevant files:** `features/category/server/queries/get-categories.ts`, `features/category/server/queries/get-categories-admin.ts`, `features/product/server/queries/get-products.ts`, `features/product/server/queries/get-products-admin.ts`, `features/service/server/queries/get-services.ts`, `features/service/server/queries/get-services-admin.ts`, `features/contact/server/queries/get-contact-messages-admin.ts`, `app/(public)/products/page.tsx`, feature mutation use cases and actions
* **Code under test:** Query callbacks, result mappings, `getProducts(categorySlug)`, and mutation invalidation behavior
* **Recommended test type:** PostgreSQL integration tests for query behavior and one end-to-end product-filter flow
* **Why testing is valuable:** Public pages are driven entirely by these projections. The filtered product URL is user-visible, image URLs are derived from storage keys, and reads are cached for five minutes. Incorrect filtering or missed invalidation can make successful admin changes invisible.
* **Scenarios to test:**

  * Product, service, category, and contact admin queries return newest records first.
  * Product reads include the selected category projection and map `imageKey` to `imageUrl`.
  * `getProducts()` returns all products; `getProducts(slug)` returns only products in that category.
  * An unknown category slug returns an empty collection rather than unrelated products.
  * Products with `description: null` remain valid in both admin and public DTOs.
  * Category queries return correct `_count.products`.
  * Service reads map public image URLs and do not expose extra fields.
  * `app/(public)/products/page.tsx` uses the first value when `category` is supplied as an array. One focused test is sufficient for this local transformation.
  * Mutations invalidate all query tags and page paths that display the changed entity. Specifically, category changes invalidate both categories and products because category names/counts appear in product views.
  * A focused end-to-end case proves that an admin-created product appears publicly and is narrowed by its category filter after navigation/refresh.
* **What not to test:** Do not test `unstable_cache` timing, cache-key serialization, or Prisma's `select` API implementation. Test the callback's data and that project code requests the correct tags.
* **Suggested mocking strategy:** Use real PostgreSQL with a small factory dataset. Stub `unstable_cache` in integration tests so it returns the wrapped function, preventing cross-test cache contamination. Keep `getPublicUrl` real with a deterministic test base URL. Mock `revalidateTag`/`revalidatePath` only when asserting requested invalidations.
* **Estimated effort:** Medium

## 5. Recommended End-to-End Flows

Keep the end-to-end suite to these three flows. Most validation and failure combinations belong in faster action, API, and integration tests.

### 1. Admin login and product lifecycle

- **Starting state:** A migrated test database contains one bcrypt-hashed admin and one category; the test upload directory is empty.
- **User actions:** Visit a nested admin URL while logged out, confirm redirection to login, attempt an incorrect password, sign in correctly, upload a small valid image, create a product, edit its title/price/image, view it on the public products page, then delete it.
- **Expected result:** Authentication gates the admin UI; valid data persists; the product appears with its category and formatted price; replacement removes the old image according to the chosen consistency policy; deletion removes the row and image.
- **Important failure case:** Invalid credentials remain on login with the generic credentials error. A separate API/integration test, rather than this long flow, should force filesystem failure.
- **Why this deserves an end-to-end test:** It crosses the project's main value chain: Auth.js, admin protection, multipart upload, server actions, Prisma, filesystem storage, cache invalidation, and public rendering.

### 2. Public contact submission and admin handling

- **Starting state:** No contact messages exist; the browser is logged out and the test limiter permits a request.
- **User actions:** Visit `/contact`, submit a valid name, Iranian mobile number, and message; sign in as admin; open `/admin/messages`; change the new message to `READ`; delete it.
- **Expected result:** The public form confirms submission and resets; the message appears as `NEW`; status persists as `READ`; deletion removes it.
- **Important failure case:** Submit an invalid phone or too-short message and confirm field-level feedback with no database row. Rate-limit denial is better tested at the action layer because exercising a real hosted quota in Playwright would be slow and brittle.
- **Why this deserves an end-to-end test:** It is the main public conversion flow and proves that public input reaches the protected administrative workflow safely.

### 3. Category constraint and public product filtering

- **Starting state:** The admin is authenticated; two categories exist, and one has a product.
- **User actions:** Attempt to delete the category in use, create a second product under the other category, then navigate to `/products` and select each category filter.
- **Expected result:** The referenced category is preserved with a meaningful error; each filter URL displays only matching products and the category counts remain correct.
- **Important failure case:** Try to create or rename a category to a title that produces an existing slug and confirm that no duplicate row appears.
- **Why this deserves an end-to-end test:** It validates a real relational business rule and the only meaningful public list filter without expanding the suite into repetitive CRUD permutations.

## 6. Areas That Do Not Need Tests

- **`components/ui/*.tsx`:** These are styling wrappers around Base UI/shadcn primitives. Testing their internal keyboard, dialog, menu, or focus behavior would mostly retest third-party libraries. Their integration is exercised through the three end-to-end flows.
- **Mostly presentational layout components:** `components/layout/footer.tsx`, `components/layout/hero.tsx`, `components/layout/hero-profile-card.tsx`, `components/layout/public-page-hero.tsx`, `components/layout/admin-header.tsx`, `components/layout/admin-sidebar.tsx`, and `components/layout/navbar.tsx` primarily render static content and navigation. Avoid snapshots and “renders without crashing” tests.
- **Static/compositional pages:** `app/(auth)/login/page.tsx`, `app/(public)/contact/page.tsx`, `app/(public)/services/page.tsx`, `app/admin/page.tsx`, and the admin list pages mostly compose already-tested feature components/queries. Do not test their markup separately unless new page-specific branching is introduced.
- **Motion and design files:** `components/motion/variants.ts`, `app/globals.css`, `docs/BEHGAMAN_DESIGN_SYSTEM_v2_DARK.md`, and static images contain no business behavior.
- **Types and module barrels:** `features/*/types/**`, `features/contact/types.ts`, `shared/types/**`, and `features/*/index.ts` either disappear at runtime or only re-export symbols.
- **Simple utility composition:** `lib/utils.ts` only combines `clsx` and `tailwind-merge`; direct tests would verify library behavior. `getPublicUrl` is the exception because it is part of persisted image mapping and can be covered inside storage/query tests.
- **Simple Prisma pass-through functions in isolation:** `create-contact-message.ts`, `delete-contact-message.ts`, and `update-contact-message-status.ts` do not need mock-heavy unit tests that merely repeat a Prisma call shape. Cover them with real-database contact integration tests.
- **Generated/declarative framework files:** `app/api/auth/[...nextauth]/route.ts`, `postcss.config.mjs`, `components.json`, `shared/types/f2f.d.ts`, and the generated Prisma client do not warrant direct tests.
- **Static error class constructors:** `shared/errors/index.ts` does not need one test per class just to assert assigned constants. Exercise the relevant classes through use-case and error-mapping behavior.
- **Cache framework mechanics:** Do not test whether Next.js honors a 300-second TTL or how `unstable_cache` stores values. Verify the query results and requested invalidation tags.
- **Sentry configuration options:** Do not assert the literal DSN, sampling values, source-map settings, or Sentry SDK internals. Only the project-owned reporting branch is optionally useful.

## 7. Suggested Implementation Order

### Phase 1: Test infrastructure and setup

1. Add Vitest with a Node environment, path-alias support, a `server-only` test alias, and setup for mocked Next cache/navigation APIs.
2. Add separate test scripts for fast tests and PostgreSQL integration tests.
3. Create an isolated test database workflow that generates Prisma Client, applies migrations, truncates data safely between tests, and refuses a non-test database name/URL.
4. Add temporary-directory helpers for storage and deterministic environment setup before importing storage/Redis modules.
5. Add Playwright only after the application-level fixtures are stable.
6. Run lint, type checking, fast tests, integration tests, and the small Playwright suite in CI.

### Phase 2: Critical business logic

1. Add the parameterized authorization matrix for every server action and the upload route.
2. Correct the missing category-action authorization and make the regression tests pass.
3. Test credentials, login action result mapping, and route/admin-layout redirects.
4. Add slug normalization/duplicate tests and category-in-use integration tests.
5. Add schema boundary and shared error-mapping tests.

### Phase 3: Important integrations and persistence

1. Add real-PostgreSQL product/service lifecycle tests.
2. Force image deletion failures and decide the consistency/compensation contract before locking assertions.
3. Add real-temporary-filesystem tests for save/delete/traversal behavior.
4. Add contact persistence/default/order tests.
5. Add query/filter/projection tests and cache invalidation assertions.
6. Add a clean migration and repeatable seed smoke test if deployment automation will use the seed.

### Phase 4: API or UI behavior

1. Test the upload route's auth, form, MIME, exact size boundary, success, and storage-error responses.
2. Test login/contact rate-limit branches with a fake limiter and controlled clock.
3. Add component tests only for `ImageUpload`, server field-error mapping in one representative form, and contact status duplicate-click suppression.

### Phase 5: Minimal end-to-end coverage

1. Admin login and product lifecycle.
2. Public contact submission and admin handling.
3. Category constraint and public product filtering.

Run these against isolated PostgreSQL and filesystem state. Do not make the suite depend on live Upstash or Sentry.

### Phase 6: Optional improvements

1. Add deployed-environment smoke checks for Upstash credentials and upload-volume writability.
2. Add populated historical migration fixtures only if upgrading existing installations is a supported deployment requirement.
3. Add production/development Sentry routing tests.
4. Add more component tests only when components gain independent behavior not already covered at a lower or end-to-end layer.
5. Use coverage reports to find missed branches in the prioritized modules, not as a target percentage for the whole repository.

## 8. Résumé Project Assessment

From a hiring reviewer’s perspective, the architecture communicates good intentions: feature boundaries are visible, server-side validation is present, errors have a serializable contract, admin mutations mostly check a session, database constraints are used, and storage keys are server-generated with traversal protection. The absence of any automated tests weakens those signals because the riskiest behavior spans several infrastructure boundaries.

The tests that would most improve confidence are:

- A table-driven authorization suite covering every mutation, especially a regression proving category actions cannot be called anonymously.
- PostgreSQL-backed category/product/service tests proving unique slugs, referential restrictions, nullable descriptions, and correct query projections.
- Product/service failure tests that demonstrate an explicit policy for database success followed by filesystem failure.
- Upload route and storage safety tests with real temporary files.
- Deterministic login/contact rate-limit and safe error-mapping tests.
- Three focused end-to-end flows demonstrating that the layers work together.

Missing authorization and database/filesystem consistency tests could raise serious reviewer concerns. They suggest that route-level UI protection may have been mistaken for mutation authorization, and that partial failures in multi-resource operations have not yet been designed explicitly. The current category actions confirm that this is a real gap rather than a theoretical concern.

A sufficient level for this project is roughly:

- Complete behavioral coverage of all authorization branches.
- Integration coverage of each distinct product/service/category business rule and persistence boundary.
- API coverage of all upload validation/failure branches.
- Action coverage of contact/login validation, rate limits, and safe errors.
- A few representative query/cache invalidation tests.
- Three reliable end-to-end flows.

That is enough without testing every component or seeking an arbitrary repository-wide percentage. Overengineering would include exhaustive snapshots, one test per DTO/type/error constructor, duplicating the same CRUD matrix at unit/component/API/end-to-end levels, emulating Auth.js or Prisma internals, standing up live Sentry and Upstash for every CI run, or building a large page-object framework for three flows.

Before presenting the project in a résumé, the minimum credible suite should contain:

1. Authorization tests for every server action and the upload endpoint, with the category-action defect fixed.
2. Login success/failure/rate-limit tests.
3. Category duplicate/update/delete-in-use integration tests.
4. Product and service create/update/delete tests, including image replacement and forced deletion failure.
5. Upload API validation plus storage traversal/write/delete tests.
6. Contact validation/rate-limit/create/status/delete tests.
7. Product category-filter/query tests and cache invalidation checks.
8. One admin product end-to-end flow and one public contact-to-admin flow; the third category/filter flow is strongly recommended.

This suite would demonstrate risk-based engineering judgment much more effectively than broad shallow coverage of the visual component library.
