# راهنمای تست و استقرار بهگامان نوا

این راهنما مرجع اجرای پروژه در محیط local، استقرار production با Docker Compose، تنظیم CI/CD، backup و عیب‌یابی است. تمام فرمان‌ها از ریشه repository اجرا می‌شوند.

## ۱. معماری production

فایل `compose.prod.yml` چهار سرویس دارد:

- `db`: PostgreSQL با volume دائمی `postgres_prod_data`
- `migrate`: اجرای `prisma migrate deploy` پیش از app
- `app`: نسخه standalone برنامه روی `127.0.0.1:3000`
- `seed`: سرویس اختیاری برای ساخت یا به‌روزرسانی ادمین و داده‌های اولیه

فایل‌های آپلودی در volume دائمی `uploads_prod_data` نگهداری می‌شوند و برنامه آن‌ها را از `/uploads/<key>` ارائه می‌کند. app فقط وقتی بالا می‌آید که دیتابیس healthy و migration موفق باشد.

## ۲. پیش‌نیازها

برای local:

- Node.js 24 و npm
- Docker Engine و Docker Compose plugin

برای سرور production علاوه بر موارد بالا:

- Git
- دامنه‌ای با DNS متصل به IP سرور
- Caddy یا Nginx برای HTTPS
- کاربر deploy با دسترسی repository و Docker

## ۳. راه‌اندازی local

```bash
npm ci
cp .env.example .env
chmod 600 .env
```

مقادیر خالی `.env` را پر کنید. برای تولید secret مناسب می‌توان از این فرمان استفاده کرد:

```bash
openssl rand -hex 32
```

برای local یک دیتابیس Upstash جدا از production استفاده کنید. سپس PostgreSQL، migration، Prisma client و seed را آماده کنید:

```bash
docker compose up -d --wait postgres
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
```

برنامه را اجرا کنید:

```bash
npm run dev
```

- سایت: `http://localhost:3000`
- ورود ادمین: `http://localhost:3000/login`

اجرای مجدد seed، password ادمین تعریف‌شده در `.env` را به‌روزرسانی می‌کند.

## ۴. تست کامل در local

بررسی سریع روزمره:

```bash
npm run lint
npm test -- --run
npm run build
```

تست integration با PostgreSQL جداگانه روی پورت `5433`:

```bash
npm run test:integration
```

برای E2E ابتدا Chromium را یک‌بار نصب کنید:

```bash
npx playwright install chromium
```

سپس مطمئن شوید پورت `3000` اشغال نیست و اجرا کنید:

```bash
npm run test:e2e
```

اگر پورت `3000` اشغال است، بدون متوقف‌کردن برنامه موجود یک پورت آزاد بدهید:

```bash
PLAYWRIGHT_PORT=3010 npm run test:e2e
```

E2E دیتابیس و upload تست را آماده می‌کند. آن را با `PLAYWRIGHT_BASE_URL` روی production اجرا نکنید، چون داده ایجاد و حذف می‌کند.

## ۵. آماده‌سازی اولیه سرور

نمونه مسیر این راهنما `/srv/behgamannava` است:

```bash
sudo mkdir -p /srv/behgamannava
sudo chown "$USER":"$USER" /srv/behgamannava
git clone git@github.com:rrealmrezarajabi/behgamannava.git /srv/behgamannava
cd /srv/behgamannava
cp .env.production.example .env.production
chmod 600 .env.production
```

مقادیر `.env.production` را پر کنید. این فایل فقط روی سرور است و هرگز commit نمی‌شود.

متغیرهای لازم:

- `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`
- `AUTH_SECRET`
- `ADMIN_USERNAME`, `ADMIN_PASSWORD`
- `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`

`DATABASE_URL` و متغیرهای storage در Compose ساخته می‌شوند. برای password دیتابیس از مقدار hex یا حروف و اعداد استفاده کنید تا URL نیاز به encode نداشته باشد.

config را اعتبارسنجی کنید:

```bash
docker compose --env-file .env.production -f compose.prod.yml config --quiet
```

## ۶. اولین deploy

```bash
docker compose --env-file .env.production -f compose.prod.yml up -d --build --wait
```

seed را فقط برای ساخت/به‌روزرسانی ادمین و داده اولیه اجرا کنید:

```bash
docker compose --env-file .env.production -f compose.prod.yml --profile seed run --rm seed
```

وضعیت را بررسی کنید:

```bash
docker compose --env-file .env.production -f compose.prod.yml ps
curl --fail http://127.0.0.1:3000/api/health
```

پاسخ صحیح health برابر `{"status":"ok"}` است.

## ۷. HTTPS و reverse proxy

پورت برنامه فقط روی localhost باز است. نمونه Caddyfile:

```caddyfile
example.com, www.example.com {
    encode zstd gzip
    reverse_proxy 127.0.0.1:3000
}
```

دامنه را جایگزین و بعد از تنظیم DNS، Caddy را reload کنید. Caddy گواهی HTTPS را خودکار مدیریت می‌کند. فقط پورت‌های `22`, `80`, `443` باید در firewall لازم باشند؛ PostgreSQL و `3000` نباید عمومی شوند.

## ۸. CI/CD با GitHub Actions

workflow در `.github/workflows/pipeline.yml` است. Pull Requestها و push به `main` ابتدا lint، unit test، integration test و production build را اجرا می‌کنند. deploy فقط برای `main` و بعد از موفقیت CI انجام می‌شود.

در GitHub یک Environment با نام `production` بسازید و secrets زیر را تنظیم کنید:

- `DEPLOY_HOST`: IP یا hostname سرور
- `DEPLOY_PORT`: پورت SSH؛ در صورت خالی بودن `22`
- `DEPLOY_USER`: کاربر deploy
- `DEPLOY_PATH`: برای مثال `/srv/behgamannava`
- `DEPLOY_SSH_KEY`: private key مخصوص deploy
- `DEPLOY_KNOWN_HOSTS`: خروجی تأییدشده `ssh-keyscan` برای سرور
- `SENTRY_AUTH_TOKEN`: اختیاری، برای upload source map هنگام CI build

public key متناظر باید در `~/.ssh/authorized_keys` کاربر deploy باشد. repository روی سرور هم باید امکان pull از GitHub داشته باشد. `.env.production` فقط روی سرور باقی می‌ماند.

## ۹. deploy دستی نسخه‌های بعدی

```bash
cd /srv/behgamannava
git fetch origin main
git checkout main
git pull --ff-only origin main
docker compose --env-file .env.production -f compose.prod.yml up -d --build --wait
curl --fail http://127.0.0.1:3000/api/health
```

مشاهده خطاها:

```bash
docker compose --env-file .env.production -f compose.prod.yml logs --tail=200 app migrate db
```

## ۱۰. credential دیتابیس موجود

`POSTGRES_*` فقط هنگام ساخته‌شدن volume برای اولین بار اعمال می‌شود. تغییر `.env.production` به‌تنهایی password دیتابیس موجود را عوض نمی‌کند.

اگر داده مهم است volume را حذف نکنید؛ ابتدا backup بگیرید و password role داخل PostgreSQL را تغییر دهید یا مقدار قبلی env را برگردانید. اگر دیتابیس کاملاً آزمایشی است، فقط پس از کنترل نام volume می‌توان آن volume را حذف و دیتابیس را از صفر ساخت. حذف volume برگشت‌پذیر نیست.

## ۱۱. backup

```bash
mkdir -p backups
chmod 700 backups
```

backup دیتابیس:

```bash
docker compose --env-file .env.production -f compose.prod.yml exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' | gzip > "backups/db-$(date +%F-%H%M%S).sql.gz"
```

backup uploadها:

```bash
docker run --rm -v behgamannava_uploads_prod_data:/data:ro -v "$PWD/backups":/backup alpine sh -c 'tar czf /backup/uploads.tar.gz -C /data .'
```

نام واقعی volume را قبل از فرمان دوم با `docker volume ls` کنترل کنید. backupها را دوره‌ای به فضای خارج از همان سرور منتقل و restore آن‌ها را آزمایش کنید.

## ۱۲. rollback و smoke test

برای rollback کد، commit سالم قبلی را checkout و Compose را دوباره build کنید. migration دیتابیس معمولاً با rollback کد برنمی‌گردد؛ پیش از migration پرریسک backup لازم است.

بعد از هر deploy:

1. صفحه اصلی، محصولات و خدمات باز شوند.
2. login ادمین کار کند.
3. ایجاد و ویرایش محصول/خدمت کار کند.
4. تصویر upload شود و URL `/uploads/...` پاسخ `200` بدهد.
5. فرم تماس و پنل پیام‌ها کار کنند.
6. `/api/health` پاسخ `200` بدهد.
7. خطاهای کنترل‌شده در Sentry قابل مشاهده باشند.

## ۱۳. نکات امنیتی

- permission فایل‌های `.env`, `.env.production` و `.env.sentry-build-plugin` برابر `600` باشد.
- Redis مربوط به local/test و production جدا باشد.
- secretها در log، Git یا issue کپی نشوند.
- SSH با key انجام و login با password غیرفعال شود.
- Docker، سیستم‌عامل و dependencyها دوره‌ای به‌روزرسانی شوند.
- seed در هر deploy خودکار اجرا نشود، چون password ادمین را مطابق env به‌روزرسانی می‌کند.
