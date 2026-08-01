# راهنمای Error Handling و مانیتورینگ خطا

این سند مرجع اصلی مدیریت خطا در پروژه است. هدف آن توضیح قرارداد پاسخ‌ها، مسئولیت هر لایه، خطاهای شناخته‌شده، نحوهٔ گزارش خطاهای غیرمنتظره و رفتار Sentry است.

فایل‌های اصلی مرتبط:

- `shared/errors/index.ts`: کلاس‌های خطای پروژه
- `shared/errors/to-action-result.ts`: تبدیل exception به پاسخ امن Server Action
- `shared/errors/report-error.ts`: مرز گزارش خطا به Sentry
- `shared/errors/prisma-error.ts`: تشخیص خطاهای شناخته‌شدهٔ Prisma
- `shared/types/action-result.ts`: قرارداد خروجی Server Actionها
- `app/api/uploads/route.ts`: نمونهٔ قرارداد خطا در Route Handler
- `app/global-error.tsx`: آخرین Error Boundary رابط کاربری
- `sentry.shared.config.ts`: تنظیمات مشترک Sentry
- `instrumentation.ts`: مانیتورینگ خطاهای request در Node و Edge

## اهداف

سیستم Error Handling پروژه باید این ویژگی‌ها را حفظ کند:

1. هیچ stack trace، پیام دیتابیس، token، مسیر فایل یا جزئیات داخلی به کاربر نمایش داده نشود.
2. خطاهای قابل‌انتظار به‌صورت یک مقدار قابل‌پیش‌بینی به UI برگردند.
3. خطاهای غیرمنتظره در production به Sentry گزارش شوند.
4. validation و خطاهای business باعث ایجاد incident غیرضروری در Sentry نشوند.
5. علت اصلی خطاهای infrastructure برای debugging حفظ شود.
6. هر خطا فقط در یک نقطه گزارش شود و event تکراری تولید نکند.

## مدل ذهنی خطاها

خطاهای پروژه در چهار گروه قرار می‌گیرند.

### ۱. خطاهای Validation

ورودی نامعتبر یک exception نیست و بخشی عادی از رفتار سیستم است. این خطاها با `safeParse` تشخیص داده و مستقیماً به‌صورت `ActionResult` برگردانده می‌شوند.

نمونه‌ها:

- فیلد خالی
- شماره تلفن نامعتبر
- فایل ارسال‌نشده
- MIME type غیرمجاز
- حجم فایل بیشتر از حد مجاز

این خطاها به Sentry گزارش نمی‌شوند.

### ۲. خطاهای Business یا Expected

این خطاها زمانی رخ می‌دهند که ورودی از نظر ساختار معتبر است، اما یک قانون کسب‌وکار اجازهٔ انجام عملیات را نمی‌دهد.

نمونه‌ها:

- slug تکراری
- رکورد پیدا نشد
- دسته‌بندی در حال استفاده است
- نام کاربری یا رمز عبور اشتباه است
- کاربر دسترسی لازم را ندارد
- درخواست rate limit شده است

Use Case می‌تواند برای این وضعیت‌ها یک زیرکلاس `AppError` پرتاب کند. Server Action آن را به پاسخ امن تبدیل می‌کند. این خطاها به‌جز `StorageError` به Sentry گزارش نمی‌شوند.

### ۳. خطاهای Infrastructure قابل بازیابی

گاهی عملیات اصلی در دیتابیس موفق شده، ولی یک عملیات جانبی شکست می‌خورد؛ برای مثال حذف تصویر قدیمی پس از update یا delete.

در این حالت:

- عملیات اصلی موفق باقی می‌ماند.
- خطای جانبی به Sentry گزارش می‌شود.
- پاسخ موفق به کاربر برگردانده می‌شود.

این رفتار برای cleanup فایل‌های product و service عمدی است، چون شکست حذف فایل نباید رکوردی را که قبلاً commit شده ناموفق نشان دهد.

### ۴. خطاهای Unexpected

هر خطایی که جزو قرارداد شناخته‌شدهٔ پروژه نباشد unexpected است.

نمونه‌ها:

- قطع‌شدن اتصال دیتابیس
- خطای ناشناختهٔ Prisma
- unavailable شدن Redis یا سرویس rate limit
- خطای غیرمنتظرهٔ Auth.js
- exception برنامه‌نویسی
- شکست `revalidatePath` یا `revalidateTag`
- خطای parsing یا اجرای یک Route Handler

این خطاها در production به Sentry گزارش می‌شوند و کاربر فقط پیام عمومی دریافت می‌کند.

## جریان کلی

```text
Client input
    |
    v
Server Action / Route Handler
    |
    +-- authorization / rate limit
    |
    +-- schema validation ------> safe VALIDATION_ERROR
    |
    +-- use case
            |
            +-- expected rule --> AppError
            |
            +-- Prisma error ---> map known codes or rethrow
            |
            +-- unknown error --> rethrow
    |
    +-- catch
            |
            +-- expected -------> safe ActionResult, no Sentry
            +-- storage --------> safe ActionResult + Sentry
            +-- unexpected -----> generic ActionResult + Sentry
```

## قرارداد `ActionResult`

Server Actionهایی که نتیجهٔ آن‌ها توسط Client Component خوانده می‌شود باید این قرارداد را برگردانند:

```ts
export type ActionResult<T> =
  | {
      success: true;
      data: T;
    }
  | {
      success: false;
      code: string;
      message: string;
      fieldErrors?: Record<string, string[]>;
    };
```

ویژگی‌های این قرارداد:

- کاملاً serializable است.
- کلاینت هیچ‌وقت یک شیء واقعی `Error` دریافت نمی‌کند.
- UI می‌تواند با `code` تصمیم بگیرد و `message` را نمایش دهد.
- `fieldErrors` فقط برای validation فیلدهای فرم استفاده می‌شود.

نمونهٔ مصرف در کلاینت:

```ts
const result = await createProductAction(values);

if (!result.success) {
  if (result.fieldErrors) {
    applyFieldErrors(result.fieldErrors);
  } else {
    toast.error(result.message);
  }

  return;
}

toast.success("محصول با موفقیت ایجاد شد");
```

کلاینت نباید متن پیام exception را parse کند. تصمیم‌گیری باید بر اساس `code` یا وجود `fieldErrors` انجام شود.

## خطاهای تعریف‌شدهٔ پروژه

| کلاس یا وضعیت | Code | معنی | گزارش به Sentry |
|---|---|---|---|
| `ValidationError` | `VALIDATION_ERROR` | ورودی نامعتبر | خیر |
| `UnauthorizedError` | `UNAUTHORIZED` | دسترسی نامعتبر | خیر |
| `InvalidCredentialsError` | `INVALID_CREDENTIALS` | اطلاعات ورود اشتباه | خیر |
| `DuplicateSlugError` | `DUPLICATE_SLUG` | slug دسته‌بندی تکراری | خیر |
| `CategoryInUseError` | `CATEGORY_IN_USE` | دسته‌بندی به محصول وابسته است | خیر |
| `ProductSlugAlreadyExistsError` | `PRODUCT_SLUG_EXISTS` | slug محصول تکراری | خیر |
| `ServiceSlugAlreadyExistsError` | `SERVICE_SLUG_EXISTS` | slug خدمت تکراری | خیر |
| `NotFoundError` | `NOT_FOUND` | موجودیت پیدا نشده | خیر |
| `StorageError` | `STORAGE_ERROR` | ذخیره یا حذف فایل ناموفق | بله |
| Auth.js با نوع `CredentialsSignin` | `INVALID_CREDENTIALS` | اطلاعات ورود اشتباه | خیر |
| سایر `AuthError`ها | `AUTH_ERROR` | خطای غیرمنتظرهٔ احراز هویت | بله |
| خطای ناشناخته | `UNKNOWN_ERROR` | شکست غیرمنتظره | بله |
| Rate limit | `RATE_LIMITED` | تعداد درخواست بیش از حد مجاز | خیر |

## `AppError` و خطاهای قابل‌انتظار

تمام خطاهای business از `AppError` ارث‌بری می‌کنند:

```ts
export class AppError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = new.target.name;
  }
}
```

برای افزودن یک خطای business جدید:

```ts
export class OrderAlreadyPaidError extends AppError {
  constructor(message = "این سفارش قبلاً پرداخت شده است") {
    super(message, "ORDER_ALREADY_PAID");
  }
}
```

کلاس جدید فقط زمانی مناسب است که:

- وضعیت برای کاربر یا UI معنی مشخصی داشته باشد.
- UI ممکن است بر اساس code رفتار متفاوتی نشان دهد.
- رخ‌دادن آن بخشی طبیعی از دامنهٔ برنامه باشد.

برای bug، خطای شبکه، query خراب یا exception ناشناخته کلاس business نسازید. این خطاها باید unexpected باقی بمانند.

## الگوی استاندارد Server Action

مرز `try/catch` باید authorization، rate limit، validation، use case و revalidation را پوشش دهد تا خطاهای infrastructure همیشه به قرارداد امن تبدیل شوند.

```ts
export async function createProductAction(
  input: unknown,
): Promise<ProductActionResult> {
  try {
    const session = await auth();

    if (!session?.user) {
      return {
        success: false,
        code: "UNAUTHORIZED",
        message: "اجازه دسترسی ندارید",
      };
    }

    const parsed = productSchema.safeParse(input);

    if (!parsed.success) {
      return {
        success: false,
        code: "VALIDATION_ERROR",
        message: "اطلاعات واردشده معتبر نیست",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const product = await createProduct(parsed.data);

    revalidatePath("/admin/products");

    return {
      success: true,
      data: toProductDTO(product),
    };
  } catch (error) {
    return toActionErrorResult(error);
  }
}
```

نکات مهم:

- از `safeParse` استفاده کنید؛ validation عادی نباید exception باشد.
- متن خام exception را در `message` قرار ندهید.
- داخل action مستقیماً `Sentry.captureException` صدا نزنید.
- گزارش خطا باید از `toActionErrorResult` و `reportUnexpectedError` عبور کند.
- expected error را catch و دوباره report نکنید.

## نگاشت exception به پاسخ امن

تابع `toActionErrorResult` تنها مرز تبدیل exception در Server Actionها است. ترتیب بررسی آن عمدی است:

1. `StorageError` گزارش می‌شود و پاسخ `STORAGE_ERROR` می‌دهد.
2. سایر `AppError`ها بدون گزارش به پاسخ business تبدیل می‌شوند.
3. `CredentialsSignin` به `INVALID_CREDENTIALS` تبدیل می‌شود.
4. سایر `AuthError`ها گزارش و به `AUTH_ERROR` تبدیل می‌شوند.
5. هر مقدار ناشناخته گزارش و به `UNKNOWN_ERROR` تبدیل می‌شود.

پیام عمومی خطای ناشناخته:

```ts
{
  success: false,
  code: "UNKNOWN_ERROR",
  message: "خطای غیرمنتظره‌ای رخ داد",
}
```

این پاسخ نباید شامل `error.message`، `stack` یا metadata داخلی باشد.

## خطاهای Prisma

کدهای شناخته‌شدهٔ Prisma در لایهٔ Use Case به خطاهای دامنه تبدیل می‌شوند:

| Prisma code | نگاشت پروژه |
|---|---|
| `P2002` | خطای duplicate slug مربوط به همان feature |
| `P2003` | `CategoryInUseError` هنگام حذف دسته‌بندی وابسته |
| `P2025` | `NotFoundError` هنگام update یا delete رکورد حذف‌شده |

نمونه:

```ts
try {
  return await prisma.product.delete({
    where: { id: input.id },
  });
} catch (error) {
  if (isPrismaErrorCode(error, "P2025")) {
    throw new NotFoundError("محصول");
  }

  throw error;
}
```

حتی اگر قبل از create یک duplicate check وجود داشته باشد، `P2002` نیز باید نگاشت شود؛ چون دو request هم‌زمان می‌توانند از check عبور کنند و constraint دیتابیس تنها مرجع قطعی است.

کدهای ناشناختهٔ Prisma نباید به یک پیام business حدسی تبدیل شوند. آن‌ها rethrow می‌شوند تا در مرز action به `UNKNOWN_ERROR` تبدیل و در Sentry ثبت شوند.

## خطاهای Storage

`StorageError` یک `AppError` است، اما برخلاف سایر خطاهای business همیشه گزارش می‌شود؛ چون شکست filesystem یک مشکل عملیاتی است.

هنگام wrap کردن خطای Node.js باید علت اصلی حفظ شود:

```ts
try {
  await writeFile(filePath, buffer);
} catch (error) {
  throw new StorageError("ذخیره‌سازی فایل ناموفق بود", {
    cause: error,
  });
}
```

وجود `cause` باعث می‌شود اطلاعاتی مانند `ENOSPC`، `EACCES` یا `EISDIR` برای debugging در دسترس باقی بماند، بدون اینکه به کاربر نمایش داده شود.

حذف فایلی که وجود ندارد (`ENOENT`) موفق در نظر گرفته می‌شود، چون نتیجهٔ مطلوب یعنی نبودن فایل از قبل برقرار است.

### Cleanup پس از commit دیتابیس

در update و delete محصول یا خدمت، ممکن است تغییر دیتابیس انجام شده باشد ولی حذف تصویر قدیمی شکست بخورد:

```ts
try {
  await deleteFile(previousImageKey);
} catch (error) {
  reportUnexpectedError(error);
}
```

در این حالت خطا report و سپس swallow می‌شود. دوباره آن را throw نکنید؛ در غیر این صورت UI عملیات commit‌شده را ناموفق نشان می‌دهد و ممکن است کاربر عملیات را تکرار کند.

## Route Handler آپلود

`POST /api/uploads` از همان اصول استفاده می‌کند، ولی به‌جای `ActionResult` مستقیم، JSON و status مناسب برمی‌گرداند:

| وضعیت | HTTP status | Code | Sentry |
|---|---:|---|---|
| session وجود ندارد | `401` | `UNAUTHORIZED` | خیر |
| فایل وجود ندارد یا معتبر نیست | `400` | `VALIDATION_ERROR` | خیر |
| ذخیرهٔ فایل شکست می‌خورد | `500` | `STORAGE_ERROR` | بله |
| auth، form-data یا اجرای handler غیرمنتظره شکست می‌خورد | `500` | `UNKNOWN_ERROR` | بله |

Handler بیرونی تمام خطاهای پیش‌بینی‌نشده را می‌گیرد تا API همیشه پاسخ JSON امن بدهد.

## Auth و Logout

در login:

- input نامعتبر → `VALIDATION_ERROR`
- rate limit → `RATE_LIMITED`
- username/password اشتباه → `INVALID_CREDENTIALS`
- سایر خطاهای Auth.js → `AUTH_ERROR` و گزارش به Sentry
- خطای Redis یا rate limiter → `UNKNOWN_ERROR` و گزارش به Sentry

Logout یک استثنا در قرارداد `ActionResult` است:

```ts
export async function logOutAction() {
  await signOut({ redirectTo: "/login" });
}
```

این action مستقیماً به form متصل است و `signOut` redirect را مدیریت می‌کند. exceptionهای redirect نباید با catch عمومی به `UNKNOWN_ERROR` تبدیل شوند.

## Error Boundary سراسری

`app/global-error.tsx` آخرین fallback رابط کاربری است. اگر خطایی از مرزهای action و route عبور کند یا هنگام render رخ دهد:

- خطا با `Sentry.captureException` ثبت می‌شود.
- پیام عمومی فارسی نمایش داده می‌شود.
- کاربر امکان اجرای `reset()` و تلاش دوباره دارد.

`global-error` جایگزین مدیریت خطای محلی نیست. خطاهای expected باید قبل از رسیدن به Error Boundary به نتیجهٔ امن تبدیل شوند.

## تنظیمات Sentry

تنظیمات client، Node و Edge از `sentry.shared.config.ts` استفاده می‌کنند تا drift بین محیط‌ها ایجاد نشود.

### محیط‌ها

| محیط | ارسال event | Performance tracing | گزارش دستی |
|---|---|---|---|
| development/test | غیرفعال | `0%` | `console.error` |
| production | فعال | `10%` | `Sentry.captureException` |

نرخ ۱۰٪ فقط مربوط به performance traceها است. خطاهای production با sample rate پیش‌فرض کامل Sentry ثبت می‌شوند.

### چه چیزهایی خودکار capture می‌شوند؟

- exceptionهای unhandled مرورگر
- unhandled promise rejectionهای مرورگر
- خطاهای render که به `global-error` می‌رسند
- خطاهای unhandled request در Node runtime
- خطاهای unhandled request در Edge runtime
- خطاهای nested React Server Component از طریق `captureRequestError`
- navigation و route transitionها برای tracing

### چه چیزهایی دستی capture می‌شوند؟

- خطاهای unexpected که در Server Action catch و به پاسخ امن تبدیل شده‌اند
- `StorageError` هنگام آپلود یا ذخیرهٔ فایل
- شکست cleanup تصویر قدیمی پس از commit دیتابیس
- `AuthError`های غیر از `CredentialsSignin`

### چه چیزهایی عمداً capture نمی‌شوند؟

- validation errorها
- unauthorized عادی
- invalid credentials
- rate limit
- duplicate slug
- not found
- category in use
- toast مربوط به شکست معمول network در upload سمت مرورگر
- حذف فایل از قبل حذف‌شده (`ENOENT`)

ثبت این موارد در Sentry فقط noise ایجاد می‌کند و incident واقعی محسوب نمی‌شود.

### Data minimization

برای جلوگیری از ارسال اطلاعات حساس، موارد زیر صریحاً غیرفعال هستند:

- user information
- cookies
- request و response headers
- request و response bodies
- URL query parameters
- GraphQL documents و variables
- GenAI inputs و outputs
- database query data
- local variables موجود در stack frame

Source context و source map برای قابل‌خواندن‌بودن stack trace حفظ می‌شوند، اما دادهٔ runtime کاربر ارسال نمی‌شود.

### Logs، Replay و Source Maps

- Sentry Logs در حال حاضر غیرفعال است و پروژه از `Sentry.logger` استفاده نمی‌کند.
- Session Replay فعال نیست.
- source mapها در production build توسط `withSentryConfig` آپلود می‌شوند.
- درخواست‌های browser به Sentry از tunnel مسیر `/monitoring` عبور می‌کنند تا ad blockerها مانع گزارش خطا نشوند.

## جلوگیری از event تکراری

قانون اصلی این است: خطا را در پایین‌ترین لایه‌ای که فقط context فنی دارد report نکنید و سپس دوباره throw نکنید.

الگوی نادرست:

```ts
try {
  await prisma.product.create({ data });
} catch (error) {
  reportUnexpectedError(error);
  throw error;
}
```

این خطا ممکن است یک بار در Use Case و دوباره در Server Action ثبت شود.

الگوی درست:

```ts
try {
  await prisma.product.create({ data });
} catch (error) {
  if (isPrismaErrorCode(error, "P2002")) {
    throw new ProductSlugAlreadyExistsError();
  }

  throw error;
}
```

گزارش نهایی unexpected error در مرز action یا request انجام می‌شود.

تنها زمانی در Use Case report و swallow می‌کنیم که عملیات جانبی شکست خورده ولی عملیات اصلی باید موفق باقی بماند؛ مانند cleanup فایل.

## قوانین امنیتی

هنگام افزودن یا تغییر Error Handling:

- هرگز `error.message` ناشناخته را به کلاینت برنگردانید.
- هرگز stack، Prisma metadata، request body یا token را داخل `ActionResult` قرار ندهید.
- password، credential و اطلاعات تماس را به context دستی Sentry اضافه نکنید.
- برای لاگین نگویید username وجود ندارد یا password اشتباه است؛ فقط `INVALID_CREDENTIALS` برگردانید.
- برای exceptionهای ناشناخته از پیام عمومی استفاده کنید.
- علت فنی خطا را با `cause` حفظ کنید، نه با نمایش آن به کاربر.

## راهنمای افزودن Feature جدید

برای هر create/update/delete جدید این چک‌لیست را دنبال کنید:

1. ورودی action از نوع `unknown` باشد.
2. validation با Zod و `safeParse` انجام شود.
3. authorization و rate limit داخل مرز `try/catch` قرار بگیرند.
4. قانون business در Use Case بررسی شود.
5. خطای business مشخص با یک `AppError` دارای code پایدار بیان شود.
6. خطاهای شناخته‌شدهٔ Prisma map شوند.
7. سایر خطاها rethrow شوند.
8. action از `toActionErrorResult` استفاده کند.
9. کلاینت فقط `ActionResult` را مصرف کند.
10. برای expected، unexpected و عدم افشای پیام داخلی تست نوشته شود.

## تست‌ها

حداقل تست‌های لازم برای هر مسیر خطا:

- validation بدون فراخوانی Use Case
- unauthorized بدون فراخوانی Use Case
- expected `AppError` با code و message صحیح و بدون report
- unexpected error با `UNKNOWN_ERROR` و یک بار report
- خطای storage با `STORAGE_ERROR`، یک بار report و حفظ `cause`
- mapping واقعی `P2002`، `P2003` یا `P2025` در integration test
- عدم تغییر داده یا revalidation هنگام شکست عملیات

تست Sentry نباید به سرویس واقعی درخواست بزند. در unit test فقط مرز پروژه mock می‌شود:

```ts
vi.mock("@/shared/errors/report-error", () => ({
  reportUnexpectedError: vi.fn(),
}));
```

SDK خود Sentry، DSN و جزئیات داخلی آن موضوع تست واحد پروژه نیستند. آنچه باید تست شود تصمیم پروژه برای report کردن یا نکردن هر نوع خطاست.

## بررسی عملیاتی پس از Deploy

پس از تغییر Sentry یا deployment infrastructure، یک smoke test کنترل‌شده انجام دهید:

1. یک exception آزمایشی بدون اطلاعات حساس در محیط production یا staging ایجاد کنید.
2. دریافت event را در Sentry تأیید کنید.
3. environment و transaction مربوط را بررسی کنید.
4. stack trace را باز کنید و صحت source map را بسنجید.
5. مطمئن شوید body، cookie، header و اطلاعات کاربر در event وجود ندارند.
6. endpoint یا کد smoke test را بلافاصله حذف کنید.

Production build موفق، فقط صحت build و upload pipeline را نشان می‌دهد؛ دریافت event باید جداگانه با smoke test تأیید شود.

## خلاصهٔ تصمیم‌ها

- خطای قابل‌انتظار یک مقدار امن برای UI است، نه incident.
- خطای غیرمنتظره در production report و برای کاربر generic می‌شود.
- `StorageError` هم پیام امن دارد و هم به‌دلیل ماهیت عملیاتی report می‌شود.
- Prisma codeهای شناخته‌شده در Use Case به زبان دامنه ترجمه می‌شوند.
- Sentry در development داده ارسال نمی‌کند.
- تمام داده‌های بالقوه حساس در Sentry صریحاً غیرفعال‌اند.
- reporting در مرز action/request انجام می‌شود تا event تکراری تولید نشود.
- `global-error` آخرین fallback است، نه ابزار مدیریت خطاهای business.
