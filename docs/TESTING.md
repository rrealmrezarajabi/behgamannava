# راهنمای تست پروژه بهگامان

این سند مرجع اصلی تست‌های پروژه است. هدف آن توضیح وضعیت واقعی تست‌ها، دلیل وجود هر لایه، ابزارهای استفاده‌شده، روش اجرا، نحوه بررسی نتیجه‌ها و اصول اضافه‌کردن تست جدید است.

## نمای کلی

در وضعیت فعلی، پروژه **۱۳۹ سناریوی خودکار در ۲۲ فایل تست** دارد:

| لایه | ابزار اصلی | فایل تست | سناریو | هدف |
| --- | --- | ---: | ---: | --- |
| Unit، Action و API | Vitest | ۱۳ | ۹۰ | بررسی سریع منطق، validation، authorization و خطاها با وابستگی‌های کنترل‌شده |
| Integration | Vitest، Prisma و PostgreSQL واقعی | ۴ | ۴۱ | بررسی persistence، constraintهای دیتابیس و چرخه عمر فایل |
| End-to-End | Playwright و Chromium | ۵ | ۸ | بررسی جریان‌های اصلی از مرورگر تا Auth.js، Server Action، دیتابیس و storage |
| **مجموع** |  | **۲۲** | **۱۳۹** |  |

تعداد سناریوهای پارامتری مانند `it.each` در این جدول به‌صورت caseهای جداگانه محاسبه شده است. برای دیدن فهرست زنده و به‌روز تست‌ها از دستورهای زیر استفاده کنید:

```bash
npx vitest list
npx vitest list --config vitest.integration.config.ts
npx playwright test --list
```

## چرا چند لایه تست داریم؟

هر لایه سؤال متفاوتی را پاسخ می‌دهد:

- **Unit و Action:** آیا منطق پروژه در یک حالت مشخص تصمیم درستی می‌گیرد؟ برای مثال، آیا درخواست مهمان قبل از اجرای use case رد می‌شود؟
- **API:** آیا endpoint آپلود status، payload و محدودیت‌های امنیتی درست دارد؟
- **Integration:** آیا منطق با PostgreSQL، Prisma و فایل واقعی همان رفتاری را دارد که انتظار داریم؟
- **E2E:** آیا اجزای واقعی از دید کاربر به‌درستی به هم متصل شده‌اند؟

تکرار محدود یک رفتار مهم بین لایه‌ها عمدی است. برای مثال، authorization اکشن در unit test بررسی می‌شود و ورود واقعی ادمین در Playwright. اولی محل دقیق خطا را سریع مشخص می‌کند و دومی اتصال کامل سیستم را ثابت می‌کند.

## ابزارها و زیرساخت

| ابزار | کاربرد در پروژه |
| --- | --- |
| Vitest | اجرای تست‌های Unit، Action، API و Integration |
| Playwright | اجرای تست‌های E2E در Chromium |
| Prisma | دسترسی به دیتابیس و بررسی رفتار persistence |
| PostgreSQL 16 | دیتابیس واقعی تست روی سرویس `postgres_test` |
| Docker Compose | راه‌اندازی PostgreSQL تست روی پورت `5433` |
| bcrypt | بررسی واقعی hash و مقایسه رمز عبور در تست authentication |
| filesystem موقت | تست امن storage بدون دست‌کاری فایل‌های عادی پروژه |
| Coverage V8 | تولید گزارش پوشش Vitest |

تنظیمات اصلی در فایل‌های زیر قرار دارند:

- `vitest.config.ts`: تست‌های سریع Unit، Action و API
- `vitest.integration.config.ts`: تست‌های Integration با اجرای ترتیبی
- `playwright.config.ts`: تست‌های E2E، مرورگر، وب‌سرور و محیط ایزوله
- `tests/setup.ts`: envهای قطعی و mockهای مشترک Vitest
- `tests/integration/setup.ts`: پاک‌سازی دیتابیس و storage بین تست‌های Integration
- `tests/e2e/prepare.ts`: آماده‌سازی دیتابیس، admin و storage پیش از E2E

## تست‌های Unit، Action و API

این مجموعه ۹۰ سناریو دارد و به‌صورت پیش‌فرض به PostgreSQL، Upstash یا Sentry واقعی متصل نمی‌شود. مرزهای خارجی mock می‌شوند، ولی validation، نگاشت خطا و منطق متعلق به پروژه واقعی باقی می‌مانند.

| فایل | تعداد | چه چیزی بررسی می‌شود؟ | چرا مهم است؟ |
| --- | ---: | --- | --- |
| `app/api/uploads/route.test.ts` | ۹ | مهمان، خطای auth، فایل غایب، مقدار غیر `File`، MIME نامعتبر، مرز دقیق ۵MB، فایل بزرگ‌تر، ذخیره موفق و خطای storage | آپلود ورودی غیرقابل‌اعتماد را دریافت می‌کند و یک مرز امنیتی است |
| `features/auth/actions/auth.actions.test.ts` | ۶ | rate limit، validation، ورود موفق، credentials اشتباه، خطای Auth.js و logout | قرارداد قابل‌نمایش اکشن login را تثبیت می‌کند |
| `features/category/actions/category.actions.test.ts` | ۶ | رد مهمان و عبور ادمین تا validation برای create، update و delete | مخفی‌بودن UI جای authorization اکشن را نمی‌گیرد |
| `features/contact/actions/contact.action.test.ts` | ۷ | rate limit فرم عمومی، validation، عمومی‌ماندن submit و authorization عملیات مدیریتی | فرم تماس عمومی است ولی مدیریت پیام باید فقط برای ادمین باشد |
| `features/product/actions/product.actions.test.ts` | ۶ | authorization ساخت، ویرایش و حذف محصول | جلوی mutation مستقیم بدون session را می‌گیرد |
| `features/service/actions/service.actions.test.ts` | ۶ | authorization ساخت، ویرایش و حذف خدمت | همان مرز امنیتی سرویس‌ها را پوشش می‌دهد |
| `lib/slug-generator.test.ts` | ۹ | فارسی، لاتین، فاصله، علائم، اعداد فارسی/عربی، ورودی خالی و متن ترکیبی | slug کلید یکتا و بخشی از URL است |
| `shared/auth/auth.test.ts` | ۱۱ | شش ورودی malformed، کاربر ناشناس، رمز اشتباه، ورود معتبر و خطاهای Prisma/bcrypt | منطق اصلی Credentials provider و عدم افشای hash را بررسی می‌کند |
| `shared/errors/report-error.test.ts` | ۲ | log محلی و ارسال خطای production به Sentry | تصمیم پروژه درباره گزارش خطا را تست می‌کند، نه SDK را |
| `shared/errors/sentry-config.test.ts` | ۲ | غیرفعال‌بودن خارج production و data minimization در production | از ارسال ناخواسته داده و tracing بیش‌ازحد جلوگیری می‌کند |
| `shared/errors/to-action-result.test.ts` | ۵ | AppError، StorageError، CredentialsSignin، AuthError و خطای ناشناخته | مانع افشای خطاهای داخلی به client می‌شود |
| `shared/storage/local-storage.test.ts` | ۱۲ | JPEG/PNG/WebP، UUID، MIME، حذف، `ENOENT`، path traversal، مسیر absolute، خطای write/unlink و URL عمومی | storage با مسیر و بایت‌های غیرقابل‌اعتماد کار می‌کند |
| `tests/unit/proxy.test.ts` | ۹ | matcher، redirect مهمان، redirect ادمین از login و دسترسی ادمین | محافظت مسیرهای `/admin` را بررسی می‌کند |

### نکته درباره mockها

در `tests/setup.ts` موارد زیر کنترل می‌شوند:

- `server-only` برای اجرای ماژول‌های server در Vitest خنثی می‌شود.
- `next/cache` به callback واقعی اجازه اجرا می‌دهد، ولی مکانیزم داخلی cache دوباره تست نمی‌شود.
- `next/navigation`، `next-auth` و `next/server` با قرارداد حداقلی موردنیاز پروژه جایگزین می‌شوند.
- envهای تست قبل از import ماژول‌ها تنظیم می‌شوند.
- Upstash و Sentry واقعی در تست‌های معمولی فراخوانی نمی‌شوند.

هدف mock کردن کدهای متعلق به پروژه نیست؛ فقط مرز framework یا سرویس خارجی کنترل می‌شود.

## تست‌های Integration

این مجموعه ۴۱ سناریو دارد و با PostgreSQL واقعی، Prisma واقعی و filesystem تستی اجرا می‌شود.

| فایل | تعداد | پوشش اصلی |
| --- | ---: | --- |
| `tests/integration/category.integration.test.ts` | ۸ | ساخت و slug، duplicate، self-update، تضاد slug، حذف، دسته در حال استفاده، رکورد مفقود، ترتیب و تعداد محصولات |
| `tests/integration/contact.integration.test.ts` | ۷ | ثبت با وضعیت `NEW`، لیست خالی، ترتیب، projection ادمین، تغییر وضعیت، حذف و رکورد مفقود |
| `tests/integration/product.integration.test.ts` | ۱۴ | create/update/delete، duplicate، foreign key، رکورد مفقود، nullable description، تعویض/حذف تصویر، failure cleanup، query و search |
| `tests/integration/service.integration.test.ts` | ۱۲ | create/update/delete، duplicate، رکورد مفقود، تعویض/حذف تصویر، failure cleanup، ترتیب query و URL عمومی |

### ایزوله‌سازی Integration

- دیتابیس روی `localhost:5433` و با نام `behgaman_test` اجرا می‌شود.
- setup اگر نام دیتابیس شامل `test` نباشد، اجرا را متوقف می‌کند.
- پیش از هر تست، جدول‌های product، category، service، contact message و user پاک می‌شوند.
- فایل‌ها در یک مسیر موقت زیر سیستم‌عامل ذخیره و بعد از تست حذف می‌شوند.
- `fileParallelism: false` فعال است تا تست‌های دیتابیس روی داده یکدیگر اثر نگذارند.
- migrationها پیش از suite با `prisma migrate deploy` اعمال می‌شوند.

## تست‌های End-to-End

Playwright هشت سناریو را در Chromium واقعی اجرا می‌کند:

| فایل | سناریو | چه چیزی ثابت می‌شود؟ |
| --- | --- | --- |
| `tests/e2e/admin-login.spec.ts` | ورود معتبر ادمین | credentials واقعی، Auth.js cookie، redirect و dashboard به هم متصل‌اند |
| `tests/e2e/admin-login.spec.ts` | رد ورود نامعتبر | کاربر روی login می‌ماند و پیام امن دریافت می‌کند |
| `tests/e2e/admin-login.spec.ts` | rate limit بعد از سه تلاش | سه تلاش پذیرفته و تلاش چهارم توسط limiter واقعی مسدود می‌شود |
| `tests/e2e/category-management.spec.ts` | ساخت دسته‌بندی | ساخت از dialog، persistence، نمایش count و حذف از UI کار می‌کند |
| `tests/e2e/contact-message.spec.ts` | ارسال موفق پیام تماس | فرم عمومی، reset، toast، persistence، نمایش `NEW` در پنل و حذف کار می‌کند |
| `tests/e2e/contact-message.spec.ts` | rate limit بعد از دو پیام | دو پیام ذخیره می‌شوند، پیام سوم مسدود و در پنل ایجاد نمی‌شود |
| `tests/e2e/product-management.spec.ts` | ساخت محصول با تصویر | دسته‌بندی، select، قیمت، آپلود، storage، دیتابیس، رندر تصویر و cleanup متصل‌اند |
| `tests/e2e/service-management.spec.ts` | ساخت خدمت با تصویر | فرم، upload API، storage، persistence، رندر تصویر و حذف کار می‌کند |

### ایزوله‌سازی E2E

وقتی `PLAYWRIGHT_BASE_URL` تنظیم نشده باشد، Playwright این مراحل را خودکار انجام می‌دهد:

1. سرویس Docker با نام `postgres_test` را اجرا می‌کند.
2. migrationهای Prisma را روی دیتابیس تست اعمال می‌کند.
3. تمام داده‌های دیتابیس تست را پاک می‌کند.
4. یک admin با `ADMIN_USERNAME` و `ADMIN_PASSWORD` می‌سازد.
5. مسیر `public/uploads/e2e` را پاک و دوباره ایجاد می‌کند.
6. Next.js development server را روی `localhost:3000` بالا می‌آورد.
7. تست‌ها را اجرا و وب‌سرور را متوقف می‌کند.

اسکریپت آماده‌سازی هم نام دیتابیس و هم مسیر upload را اعتبارسنجی می‌کند و در صورت ناامن‌بودن مقصد، به‌جای حذف داده متوقف می‌شود.

برای جلوگیری از تداخل quota، هر تست یک مقدار منحصربه‌فرد برای `x-forwarded-for` دارد. درخواست browser به tunnel مانیتورینگ Sentry نیز stub می‌شود، چون تست E2E نباید به Sentry واقعی وابسته باشد. تست‌های rate limit لاگین و تماس، Upstash واقعی تنظیم‌شده در `.env` را بررسی می‌کنند.

> **هشدار:** Integration و E2E از یک PostgreSQL تستی استفاده می‌کنند و هر دو داده‌ها را پاک می‌کنند. آن‌ها را هم‌زمان اجرا نکنید.

> **هشدار:** اگر `PLAYWRIGHT_BASE_URL` تنظیم شود، آماده‌سازی دیتابیس محلی و وب‌سرور انجام نمی‌شود. این حالت فقط برای یک deployment آزمایشی و قابل‌پاک‌سازی است. تست‌ها را روی production اجرا نکنید؛ آن‌ها داده ایجاد و حذف می‌کنند.

## پیش‌نیازها

پیش از اولین اجرا موارد زیر لازم‌اند:

- Node.js و npm
- Docker و Docker Compose
- dependencyهای نصب‌شده با `npm install`
- مرورگر Chromium مربوط به Playwright
- envهای معتبر برای اجرای E2E

نصب مرورگر Playwright:

```bash
npx playwright install chromium
```

حداقل envهای مهم برای E2E:

```dotenv
AUTH_SECRET=...
ADMIN_USERNAME=...
ADMIN_PASSWORD=...
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
```

`DATABASE_URL` عادی پروژه برای اجرای local E2E استفاده نمی‌شود؛ config آن را با URL دیتابیس تست جایگزین می‌کند.

## روش اجرای تست‌ها

### Unit، Action و API

اجرای یک‌باره تمام تست‌های سریع:

```bash
npm test -- --run
```

حالت watch هنگام توسعه:

```bash
npm test
```

رابط گرافیکی Vitest:

```bash
npm run test:ui
```

اجرای یک فایل یا یک نام مشخص:

```bash
npm test -- --run shared/auth/auth.test.ts
npm test -- --run -t "returns RATE_LIMITED"
```

گزارش coverage:

```bash
npm test -- --run --coverage
```

خروجی HTML coverage در `coverage/index.html` ساخته می‌شود.

### Integration

اجرای کامل، شامل بالا آوردن دیتابیس و migration:

```bash
npm run test:integration
```

برای اجرای یک فایل خاص، ابتدا محیط را آماده کنید:

```bash
npm run test:integration:db
npm run test:integration:prepare
npx vitest run --config vitest.integration.config.ts tests/integration/category.integration.test.ts
```

توقف container تست پس از پایان کار، در صورت نیاز:

```bash
docker compose stop postgres_test
```

### End-to-End

اجرای کامل E2E:

```bash
npm run test:e2e
```

اجرای یک spec خاص:

```bash
npm run test:e2e -- product-management.spec.ts
```

حالت UI:

```bash
npm run test:e2e:ui
```

اجرای headed یا debug:

```bash
npx playwright test --headed
PWDEBUG=1 npx playwright test product-management.spec.ts
```

مشاهده آخرین گزارش HTML:

```bash
npx playwright show-report
```

### بررسی کامل قبل از commit یا merge

برای یک بررسی کامل، commandها را به‌ترتیب اجرا کنید:

```bash
npm run lint
npx tsc --noEmit
npm test -- --run
npm run test:integration
npm run test:e2e
```

Integration و E2E را در این ترتیب و نه به‌صورت parallel اجرا کنید.

## چگونه نتیجه را بررسی کنیم؟

### خروجی Vitest

اجرای موفق باید تعداد فایل‌ها و تست‌های پاس‌شده را با exit code صفر نشان دهد. در شکست، Vitest مقدار expected و received، stack و محل assertion را چاپ می‌کند.

برای دیدن اینکه تست موردنظر واقعاً کشف می‌شود:

```bash
npx vitest list
npx vitest list --config vitest.integration.config.ts
```

### خروجی Playwright

اجرای موفق باید در انتها تعداد تست‌های پاس‌شده را نشان دهد. در شکست، موارد زیر را بررسی کنید:

- `playwright-report/index.html`: گزارش تعاملی
- `test-results/`: error context و artifactهای اجرای شکست‌خورده
- trace اجرای retry در CI، چون `trace: "on-first-retry"` تنظیم شده است

برای دیدن تست‌های کشف‌شده بدون اجرا:

```bash
npx playwright test --list
```

پیام `CredentialsSignin` هنگام تست ورود اشتباه مورد انتظار است. هشدار `NO_COLOR` نیز روی نتیجه تست اثر ندارد. معیار اصلی، exit code و خلاصه نهایی runner است.

## اصول نوشتن تست جدید

- تست را نزدیک لایه‌ای بنویسید که رفتار متعلق به آن است؛ هر خطا نیازمند E2E نیست.
- authorization هر mutation را در سمت server تست کنید، حتی اگر دکمه آن در UI مهمان وجود ندارد.
- برای ruleهای دیتابیس و lifecycle فایل از Integration استفاده کنید.
- E2E را به جریان‌های باارزش و چندلایه محدود کنید.
- از selectorهای accessible مانند `getByRole` و `getByLabel` استفاده کنید.
- داده تست را با suffix منحصربه‌فرد بسازید تا اجرای parallel collision نداشته باشد.
- داده و فایل ساخته‌شده را در پایان happy path حذف کنید.
- در تست rate limit، IP یک تست باید ثابت و بین تست‌ها متفاوت باشد.
- پیام، status، نبود side effect و وضعیت نهایی دیتابیس را بررسی کنید؛ فقط visible بودن یک toast کافی نیست.
- Sentry، Auth.js internals، Next cache internals و UI libraryهای شخص ثالث را دوباره تست نکنید.
- تست نباید به development database یا مسیر upload عادی دسترسی destructive داشته باشد.

الگوی نام‌گذاری فعلی:

```text
*.test.ts                 Unit، Action و API
*.integration.test.ts     Integration
*.spec.ts                 Playwright E2E
```

## مواردی که عمداً مستقیم تست نمی‌شوند

- wrapperهای ظاهری `components/ui`
- CSS، animation و فایل‌های design
- typeها و barrel exportها
- Prisma generated client
- جزئیات داخلی JWT/cookie در Auth.js
- پیاده‌سازی داخلی cache در Next.js
- رفتار داخلی SDKهای Sentry و Upstash

این بخش‌ها یا declarative هستند، یا متعلق به کتابخانه‌های ثالث‌اند، یا به‌صورت غیرمستقیم در جریان‌های اصلی پوشش داده می‌شوند.

## پوشش‌های مهم باقی‌مانده

با وجود پوشش فعلی، این موارد هنوز E2E اختصاصی ندارند:

- جلوگیری از حذف دسته‌بندی در حال استفاده از داخل UI؛ rule دیتابیس آن در Integration پوشش داده شده است.
- ویرایش محصول یا خدمت و تعویض تصویر از مرورگر؛ lifecycle آن در Integration پوشش داده شده است.
- تغییر وضعیت پیام تماس از `NEW` به `READ` در Playwright؛ persistence آن در Integration تست شده است.
- smoke test تاریخچه migration روی دیتابیس قدیمی و دارای داده.

اضافه‌کردن تست جدید باید بر اساس ریسک و رفتار جدید انجام شود، نه صرفاً برای افزایش درصد coverage.
