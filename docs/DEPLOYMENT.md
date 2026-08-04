# راهنمای صفر تا صد تست و Deploy پروژه بهگامان نوا

این سند برای کسی نوشته شده که هیچ تجربه قبلی از deploy ندارد. اگر مراحل را به‌ترتیب انجام دهید، بدون Agent هم می‌توانید پروژه را روی یک VPS اجرا، به دامنه متصل، HTTPS را فعال، CI/CD را راه‌اندازی، backup تهیه و نسخه جدید منتشر کنید.

> هر عبارتی مثل `<SERVER_IP>` یا `<DOMAIN>` یک placeholder است. خود علامت‌های `<` و `>` را وارد نکنید و مقدار واقعی را جایگزین کنید.

> فرمان‌های این سند برای یک کامپیوتر local مبتنی بر Linux/macOS و یک VPS تازه با Ubuntu LTS نوشته شده‌اند. در Windows بهتر است از WSL2 استفاده کنید. فرمانی را که خروجی یا مفهومش را متوجه نشده‌اید روی سرور production اجرا نکنید.

### مشخصات واقعی این پروژه

| بخش | پیاده‌سازی پروژه |
|---|---|
| Runtime | Node.js 24 Alpine |
| Framework | Next.js 16 با خروجی `standalone` |
| Database | PostgreSQL 16 |
| ORM/Migration | Prisma 7 و `prisma migrate deploy` |
| Authentication | Auth.js/NextAuth با session نوع JWT |
| Rate limit | Upstash Redis برای login و فرم تماس |
| File storage | volume محلی Docker برای تصاویر uploadشده |
| Monitoring | Sentry در `NODE_ENV=production` |
| Reverse proxy/TLS | Caddy روی خود VPS |
| CI/CD | GitHub Actions و deploy از طریق SSH |

### محدودیت‌های معماری فعلی

- storage فایل‌ها local و مناسب یک VPS است؛ برای چند app server باید به object storage مانند S3 مهاجرت شود.
- PostgreSQL روی همان VPS اجرا می‌شود؛ availability آن به سلامت همان سرور وابسته است.
- `/api/health` اتصال PostgreSQL را بررسی می‌کند، اما Upstash Redis، Caddy و فضای دیسک را بررسی نمی‌کند.
- CI فعلی lint، unit test، integration test و build را اجرا می‌کند؛ E2E باید طبق بخش local به‌صورت جدا اجرا شود.
- workflow قبل از deploy خودکار backup نمی‌گیرد؛ قبل از merge کردن migration پرریسک، backup دستی یا زمان‌بندی‌شده الزامی است.

## فهرست مسیر کلی

1. تست پروژه در کامپیوتر شخصی
2. merge کردن branch آماده‌سازی production
3. خرید VPS و دامنه
4. ساخت Redis در Upstash
5. اتصال به سرور و ساخت کاربر deploy
6. نصب Docker، Git، firewall و Caddy
7. تنظیم DNS دامنه
8. clone کردن repository روی سرور
9. ساخت `.env.production`
10. اولین deploy و seed دیتابیس
11. فعال‌سازی HTTPS
12. تنظیم GitHub Secrets و deploy خودکار
13. انتشار نسخه‌های بعدی
14. backup، restore و rollback
15. عیب‌یابی خطاهای رایج

---

## ۱. تفاوت محیط‌ها

پروژه سه محیط جدا دارد:

| محیط | env | دیتابیس | کاربرد |
|---|---|---|---|
| Local development | `.env` | PostgreSQL لوکال روی پورت `5432` | برنامه‌نویسی روزانه |
| Local production simulation | `.env.production` | volume جدا داخل Docker | آزمایش production روی کامپیوتر شخصی |
| VPS production | `.env.production` روی سرور | volume دائمی سرور | سایت واقعی |

اطلاعات ورود ادمین هر محیط از env همان محیط می‌آید. استفاده از password `.env` برای برنامه‌ای که با `.env.production` اجرا شده الزاماً کار نمی‌کند.

## ۲. اجرای پروژه در local

### ۲.۱ پیش‌نیازها

- Node.js 24
- npm
- Docker Engine و Docker Compose
- Git

نسخه‌ها را کنترل کنید:

```bash
node --version
npm --version
docker --version
docker compose version
git --version
```

### ۲.۲ نصب dependency و ساخت env

از ریشه پروژه:

```bash
npm ci
cp .env.example .env
chmod 600 .env
```

فایل `.env` را باز و مقادیر خالی را پر کنید. برای تولید secret می‌توانید چند بار فرمان زیر را اجرا کنید:

```bash
openssl rand -hex 32
```

نمونه ساختار `.env`:

```dotenv
POSTGRES_DB=behgamannava
POSTGRES_USER=behgamannava_app
POSTGRES_PASSWORD=<RANDOM_DATABASE_PASSWORD>
DATABASE_URL=postgresql://behgamannava_app:<RANDOM_DATABASE_PASSWORD>@localhost:5432/behgamannava

AUTH_SECRET=<RANDOM_AUTH_SECRET>
ADMIN_USERNAME=<LOCAL_ADMIN_USERNAME>
ADMIN_PASSWORD=<LOCAL_ADMIN_PASSWORD>

UPSTASH_REDIS_REST_URL=<LOCAL_UPSTASH_REST_URL>
UPSTASH_REDIS_REST_TOKEN=<LOCAL_UPSTASH_REST_TOKEN>

STORAGE_DRIVER=local
STORAGE_LOCAL_DIRECTORY=./public/uploads
STORAGE_PUBLIC_BASE_URL=/uploads
```

در `DATABASE_URL` باید password دقیقاً با `POSTGRES_PASSWORD` یکسان باشد. برای جلوگیری از مشکل URL، برای password دیتابیس از خروجی hex فرمان `openssl rand -hex 32` استفاده کنید.

### ۲.۳ ساخت دیتابیس و اجرای برنامه

```bash
docker compose up -d --wait postgres
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

آدرس‌ها:

- سایت: `http://localhost:3000`
- ورود ادمین: `http://localhost:3000/login`

توقف dev server با `Ctrl+C` انجام می‌شود. توقف دیتابیس بدون حذف داده:

```bash
docker compose stop postgres
```

اجرای دوباره دیتابیس:

```bash
docker compose up -d --wait postgres
```

### ۲.۴ اجرای تست‌ها

```bash
npm run lint
npm test -- --run
npm run test:integration
npm run build
```

نصب مرورگر Playwright فقط برای بار اول:

```bash
npx playwright install chromium
```

اجرای E2E:

```bash
npm run test:e2e
```

اگر پورت `3000` اشغال است:

```bash
PLAYWRIGHT_PORT=3010 npm run test:e2e
```

هیچ‌وقت E2E را روی دیتابیس production اجرا نکنید؛ تست‌ها داده می‌سازند و حذف می‌کنند.

### ۲.۵ شبیه‌سازی production در local

```bash
cp .env.production.example .env.production
chmod 600 .env.production
```

مقادیر فایل را پر کنید و سپس:

```bash
docker compose --env-file .env.production -f compose.prod.yml config --quiet
docker compose --env-file .env.production -f compose.prod.yml up -d --build --wait
docker compose --env-file .env.production -f compose.prod.yml --profile seed run --rm seed
curl --fail http://127.0.0.1:3000/api/health
```

پاسخ صحیح:

```json
{"status":"ok"}
```

توقف شبیه‌سازی production بدون حذف داده:

```bash
docker compose --env-file .env.production -f compose.prod.yml stop
```

---

## ۳. آماده‌کردن کد قبل از خرید سرور

مطمئن شوید تغییرات production داخل branch `main` قرار گرفته‌اند و CI آن branch سبز است. اگر تغییرات هنوز روی branch دیگری هستند، Pull Request بسازید، منتظر سبزشدن CI بمانید و سپس آن را داخل `main` merge کنید.

وجود فایل‌های لازم را در GitHub کنترل کنید:

```text
Dockerfile
compose.prod.yml
.env.production.example
.github/workflows/pipeline.yml
docs/DEPLOYMENT.md
```

Workflow طوری تنظیم شده که تا وقتی Repository Variable زیر وجود نداشته باشد، deploy انجام نمی‌شود:

```text
DEPLOY_ENABLED=true
```

پس merge کردن قبل از خرید VPS امن است؛ job مربوط به deploy فقط skip می‌شود.

---

## ۴. خرید VPS و دامنه

### ۴.۱ حداقل مشخصات پیشنهادی VPS

- Ubuntu LTS نسخه 64-bit
- 2 vCPU
- 4GB RAM
- حداقل 40GB SSD
- IPv4 عمومی ثابت
- امکان اتصال SSH

بعد از خرید باید این اطلاعات را از پنل سرویس‌دهنده داشته باشید:

```text
Server IP
SSH username (معمولاً root)
SSH port (معمولاً 22)
Password یا SSH key اولیه
```

### ۴.۲ دامنه

یک دامنه تهیه کنید. در ادامه از این مثال‌ها استفاده می‌شود:

```text
example.com
www.example.com
```

آن‌ها را با دامنه واقعی خود جایگزین کنید.

---

## ۵. ساخت Redis production در Upstash

این پروژه برای rate limit ورود و فرم تماس از Upstash Redis استفاده می‌کند.

1. وارد [Upstash Console](https://console.upstash.com/) شوید.
2. بخش Redis را باز کنید.
3. روی `Create Database` بزنید.
4. نامی مانند `behgamannava-production` انتخاب کنید.
5. region نزدیک به محل VPS را انتخاب کنید.
6. بعد از ساخته‌شدن دیتابیس، در صفحه Details یا REST API این دو مقدار را کپی کنید:

```text
UPSTASH_REDIS_REST_URL
UPSTASH_REDIS_REST_TOKEN
```

از Standard Token استفاده کنید؛ برنامه برای rate limit نیاز به نوشتن دارد. Token را داخل Git، issue یا چت عمومی قرار ندهید. راهنمای رسمی: [Upstash Redis Getting Started](https://upstash.com/docs/redis/overall/getstarted).

در پیاده‌سازی فعلی، محدودیت‌ها این‌ها هستند:

- login: حداکثر ۳ تلاش در ۱۵ دقیقه برای هر IP
- فرم تماس: حداکثر ۲ پیام در یک ساعت برای هر IP

برای local/test و production دیتابیس Upstash جدا بسازید تا تست‌ها rate limit یا quota سایت واقعی را مصرف نکنند.

---

## ۶. اتصال اولیه به VPS

در کامپیوتر خودتان:

```bash
ssh root@<SERVER_IP>
```

اگر پورت SSH متفاوت است:

```bash
ssh -p <SSH_PORT> root@<SERVER_IP>
```

بعد از ورود، سیستم را به‌روزرسانی کنید:

```bash
apt update
apt upgrade -y
apt install -y git curl ca-certificates nano ufw openssl dnsutils cron
```

timezone اختیاری:

```bash
timedatectl set-timezone Asia/Tehran
```

### ۶.۱ ساخت کاربر deploy

بهتر است deployment با root انجام نشود:

```bash
adduser deploy
usermod -aG sudo deploy
```

یک password قوی برای کاربر `deploy` انتخاب کنید. سپس از کامپیوتر خودتان کلید SSH بسازید:

```bash
ssh-keygen -t ed25519 -C "behgamannava-admin" -f ~/.ssh/behgamannava_admin
ssh-copy-id -i ~/.ssh/behgamannava_admin.pub deploy@<SERVER_IP>
```

اگر پورت سفارشی دارید:

```bash
ssh-copy-id -p <SSH_PORT> -i ~/.ssh/behgamannava_admin.pub deploy@<SERVER_IP>
```

قبل از بستن session مربوط به root، در terminal دیگری ورود کاربر جدید را تست کنید:

```bash
ssh -i ~/.ssh/behgamannava_admin deploy@<SERVER_IP>
```

تا وقتی ورود کاربر `deploy` را تأیید نکرده‌اید، login با root/password را غیرفعال نکنید تا از سرور بیرون نمانید.

---

## ۷. تنظیم firewall

اگر SSH روی پورت 22 است:

```bash
sudo ufw allow OpenSSH
```

اگر SSH روی پورت دیگری است، قبل از فعال‌کردن firewall همان پورت را باز کنید:

```bash
sudo ufw allow <SSH_PORT>/tcp
```

پورت‌های وب:

```bash
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
sudo ufw status verbose
```

پورت PostgreSQL و پورت `3000` را public نکنید. برنامه در Compose فقط به `127.0.0.1:3000` bind شده است.

---

## ۸. نصب Docker روی Ubuntu

این دستورات از روش رسمی apt repository داکر استفاده می‌کنند:

```bash
sudo apt update
sudo apt install -y ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
```

repository داکر را اضافه کنید:

```bash
sudo tee /etc/apt/sources.list.d/docker.sources > /dev/null <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF
```

نصب:

```bash
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo systemctl enable --now docker
```

اجازه اجرای Docker به کاربر deploy:

```bash
sudo usermod -aG docker deploy
```

از SSH خارج و دوباره وارد شوید تا group جدید اعمال شود:

```bash
exit
ssh -i ~/.ssh/behgamannava_admin deploy@<SERVER_IP>
```

تست:

```bash
docker run --rm hello-world
docker compose version
```

عضویت در group داکر عملاً دسترسی سطح بالا به سرور می‌دهد؛ فقط کاربر deploy باید عضو آن باشد. مرجع رسمی: [Install Docker Engine on Ubuntu](https://docs.docker.com/engine/install/ubuntu/).

---

## ۹. تنظیم DNS دامنه

در پنل DNS دامنه این recordها را بسازید:

| Type | Name | Value | TTL |
|---|---|---|---|
| A | `@` | `<SERVER_IP>` | 300 یا Auto |
| A | `www` | `<SERVER_IP>` | 300 یا Auto |

اگر VPS شما IPv6 ندارد، record نوع `AAAA` اشتباه را حذف کنید. اگر از Cloudflare استفاده می‌کنید، برای اولین دریافت certificate موقتاً Proxy را روی `DNS only` قرار دهید.

اگر فقط دامنه اصلی را می‌خواهید و `www` لازم نیست، record و block مربوط به `www` را از DNS و Caddyfile حذف کنید؛ DNS و Caddyfile باید با هم هماهنگ باشند.

از کامپیوتر خودتان بررسی کنید:

```bash
dig +short <DOMAIN> A
dig +short www.<DOMAIN> A
```

هر دو باید IP سرور را نشان دهند. انتشار DNS ممکن است از چند دقیقه تا چند ساعت طول بکشد.

---

## ۱۰. clone کردن repository روی سرور

وارد سرور با کاربر deploy شوید.

### حالت A: repository عمومی

```bash
sudo mkdir -p /srv/behgamannava
sudo chown deploy:deploy /srv/behgamannava
git clone https://github.com/rrealmrezarajabi/behgamannava.git /srv/behgamannava
cd /srv/behgamannava
git checkout main
```

### حالت B: repository خصوصی

روی سرور و با کاربر deploy:

```bash
ssh-keygen -t ed25519 -C "behgamannava-production-readonly" -f ~/.ssh/github_behgamannava -N ""
cat ~/.ssh/github_behgamannava.pub
```

خروجی public key را در GitHub از مسیر زیر اضافه کنید:

```text
Repository → Settings → Deploy keys → Add deploy key
```

گزینه write access را فعال نکنید. سپس فایل SSH config را بسازید:

```bash
nano ~/.ssh/config
```

محتوا:

```sshconfig
Host github.com
    HostName github.com
    User git
    IdentityFile ~/.ssh/github_behgamannava
    IdentitiesOnly yes
```

سپس:

```bash
chmod 600 ~/.ssh/config ~/.ssh/github_behgamannava
ssh -T git@github.com
sudo mkdir -p /srv/behgamannava
sudo chown deploy:deploy /srv/behgamannava
git clone git@github.com:rrealmrezarajabi/behgamannava.git /srv/behgamannava
cd /srv/behgamannava
git checkout main
```

GitHub در تست SSH پیام موفقیت احراز هویت و نداشتن shell access را نمایش می‌دهد؛ نداشتن shell روی GitHub طبیعی است.

کنترل نهایی:

```bash
git status
git remote -v
```

---

## ۱۱. ساخت env پروداکشن

```bash
cd /srv/behgamannava
cp .env.production.example .env.production
chmod 600 .env.production
nano .env.production
```

برای تولید secretها سه یا چهار بار اجرا کنید و خروجی‌ها را در password manager نگه دارید:

```bash
openssl rand -hex 32
```

ساختار نهایی:

```dotenv
POSTGRES_DB=behgamannava
POSTGRES_USER=behgamannava_app
POSTGRES_PASSWORD=<RANDOM_HEX_DATABASE_PASSWORD>

AUTH_SECRET=<RANDOM_HEX_AUTH_SECRET>

ADMIN_USERNAME=<PRODUCTION_ADMIN_USERNAME>
ADMIN_PASSWORD=<STRONG_ADMIN_PASSWORD>

UPSTASH_REDIS_REST_URL=<UPSTASH_HTTPS_REST_URL>
UPSTASH_REDIS_REST_TOKEN=<UPSTASH_STANDARD_REST_TOKEN>
```

نکات مهم:

- مقدار واقعی را جایگزین placeholderها کنید.
- فاصله قبل یا بعد `=` نگذارید.
- برای `POSTGRES_PASSWORD` و `AUTH_SECRET` از خروجی hex استفاده کنید.
- اگر password ادمین شامل فاصله، `#` یا علامت‌های خاص است، برای جلوگیری از تفسیر اشتباه env بهتر است آن را نیز با یک مقدار طولانی شامل حروف و اعداد تنظیم کنید.
- `DATABASE_URL` را اضافه نکنید؛ Compose آن را می‌سازد.
- متغیرهای storage را اضافه نکنید؛ Compose آن‌ها را می‌سازد.
- فایل را commit نکنید.
- تغییر `POSTGRES_PASSWORD` بعد از ساخته‌شدن volume، password دیتابیس موجود را خودکار عوض نمی‌کند.
- `ADMIN_USERNAME` و `ADMIN_PASSWORD` فقط هنگام اجرای سرویس `seed` خوانده می‌شوند؛ تغییر فایل به‌تنهایی credential ادمین داخل دیتابیس را عوض نمی‌کند.

اعتبارسنجی بدون چاپ secretها:

```bash
docker compose --env-file .env.production -f compose.prod.yml config --quiet
```

اگر خروجی ندارد و exit code صفر است، config معتبر است:

```bash
echo $?
```

باید `0` نمایش داده شود.

---

## ۱۲. اولین deploy روی VPS

```bash
cd /srv/behgamannava
docker compose --env-file .env.production -f compose.prod.yml up -d --build --wait
```

در اولین build دانلود imageها و نصب dependencyها چند دقیقه زمان می‌برد.

این فرمان سه کار را به‌ترتیب انجام می‌دهد:

1. image مربوط به migration و app را می‌سازد.
2. PostgreSQL را بالا می‌آورد و منتظر healthy شدن آن می‌ماند.
3. migration را اجرا می‌کند و فقط در صورت موفقیت، app را شروع می‌کند.

داده دیتابیس و uploadها داخل Docker volume ذخیره می‌شوند و با rebuild یا `docker compose down` معمولی حذف نمی‌شوند. گزینه `-v` را استفاده نکنید.

وضعیت:

```bash
docker compose --env-file .env.production -f compose.prod.yml ps -a
```

انتظار:

- `db`: healthy
- `migrate`: exited با code صفر
- `app`: healthy

ساخت ادمین و داده اولیه:

```bash
docker compose --env-file .env.production -f compose.prod.yml --profile seed run --rm seed
```

اجرای دوباره seed password ادمین را مطابق `.env.production` به‌روزرسانی می‌کند، بنابراین آن را در هر deploy خودکار اجرا نکنید.

تست داخلی:

```bash
curl --fail http://127.0.0.1:3000/api/health
curl --fail --output /dev/null http://127.0.0.1:3000/
```

قبل از ادامه، ورود ادمین را نیز از طریق SSH tunnel یا بعد از فعال‌شدن Caddy تست کنید. health موفق فقط PostgreSQL را تأیید می‌کند و جای smoke test رابط کاربری را نمی‌گیرد.

اگر خطا رخ داد:

```bash
docker compose --env-file .env.production -f compose.prod.yml logs --no-color --tail=200 app migrate db
```

---

## ۱۳. نصب و تنظیم Caddy برای HTTPS

نصب رسمی Caddy روی Ubuntu:

```bash
sudo apt install -y debian-keyring debian-archive-keyring apt-transport-https curl
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo chmod o+r /usr/share/keyrings/caddy-stable-archive-keyring.gpg
sudo chmod o+r /etc/apt/sources.list.d/caddy-stable.list
sudo apt update
sudo apt install -y caddy
```

فایل تنظیمات:

```bash
sudo nano /etc/caddy/Caddyfile
```

محتوا، با جایگزینی دامنه:

```caddyfile
www.example.com {
    redir https://example.com{uri} permanent
}

example.com {
    encode zstd gzip
    reverse_proxy 127.0.0.1:3000
}
```

اعتبارسنجی و reload:

```bash
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy
sudo systemctl status caddy --no-pager
```

در Caddy نیازی به تنظیم دستی headerهای `Host` یا `X-Forwarded-*` نیست؛ reverse proxy استاندارد آن‌ها را مدیریت می‌کند و app نیز `AUTH_TRUST_HOST=true` دارد.

تست:

```bash
curl -I https://<DOMAIN>
curl --fail https://<DOMAIN>/api/health
```

اگر certificate صادر نشد، DNS و بازبودن پورت‌های 80 و 443 را بررسی کنید:

```bash
sudo journalctl -u caddy --no-pager -n 200
sudo ufw status
```

Caddy وقتی دامنه به سرور اشاره کند و پورت‌های 80/443 قابل دسترس باشند، HTTPS را خودکار دریافت و تمدید می‌کند. منابع رسمی: [Caddy Install](https://caddyserver.com/docs/install) و [Caddy HTTPS Quick Start](https://caddyserver.com/docs/quick-starts/https).

---

## ۱۴. تنظیم CI/CD گیت‌هاب

Workflow پروژه در `.github/workflows/pipeline.yml` قرار دارد:

- Pull Request: lint، unit test، integration test، build و ساخت هر دو image داکر
- push به `main`: همان CI، ساخت artifact شامل imageهای نهایی و در صورت فعال‌بودن deploy، انتقال آن به VPS
- deploy فقط وقتی `DEPLOY_ENABLED=true` باشد

هیچ dependency یا application imageای در deploy خودکار روی VPS ساخته نمی‌شود. GitHub Actions imageهای `app` و `migrator` را می‌سازد و cache می‌کند، artifact فشرده را با SSH می‌فرستد و VPS فقط `docker load` و `docker compose up --no-build` اجرا می‌کند. بنابراین اجرای `npm ci` یا `next build` در log مربوط به job انتشار نشانهٔ استفاده از workflow قدیمی است.

### ۱۴.۱ ساخت SSH key مخصوص GitHub Actions

این کلید را روی کامپیوتر امن خودتان بسازید، نه داخل repository:

```bash
ssh-keygen -t ed25519 -C "github-actions-behgamannava" -f ~/.ssh/github_actions_behgamannava -N ""
```

public key را روی سرور نصب کنید:

```bash
ssh-copy-id -i ~/.ssh/github_actions_behgamannava.pub deploy@<SERVER_IP>
```

تست:

```bash
ssh -i ~/.ssh/github_actions_behgamannava deploy@<SERVER_IP> 'whoami && cd /srv/behgamannava && git status'
```

باید `deploy` و وضعیت repository را نمایش دهد.

### ۱۴.۲ ساخت known_hosts تأییدشده

روی سرور fingerprint را ببینید:

```bash
sudo ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
```

روی کامپیوتر خودتان:

```bash
ssh-keyscan -t ed25519 -H -p 22 <SERVER_IP> > ~/.ssh/github_actions_known_hosts
ssh-keygen -lf ~/.ssh/github_actions_known_hosts
```

fingerprintها را مقایسه کنید. اگر پورت SSH متفاوت است، `22` را عوض کنید.

### ۱۴.۳ ساخت Environment و Secrets

در GitHub:

```text
Repository → Settings → Environments → New environment
```

نام را دقیقاً `production` بگذارید. سپس در `Environment secrets` این موارد را بسازید:

| Secret | مقدار |
|---|---|
| `DEPLOY_HOST` | IP یا hostname سرور |
| `DEPLOY_PORT` | معمولاً `22` |
| `DEPLOY_USER` | `deploy` |
| `DEPLOY_PATH` | `/srv/behgamannava` |
| `DEPLOY_SSH_KEY` | تمام محتوای فایل private key یعنی `github_actions_behgamannava` |
| `DEPLOY_KNOWN_HOSTS` | تمام محتوای `~/.ssh/github_actions_known_hosts` |

اگر plan یک repository خصوصی امکان Environment Secret نمی‌دهد، همین نام‌ها را در مسیر زیر به‌صورت Repository Secret بسازید؛ workflow از هر دو حالت پشتیبانی می‌کند:

```text
Repository → Settings → Secrets and variables → Actions → Secrets
```

private key را نمایش دهید و کامل کپی کنید:

```bash
cat ~/.ssh/github_actions_behgamannava
```

بعد از ثبت Secret، فایل‌های key را در جای امن نگه دارید و هرگز commit نکنید.

### ۱۴.۴ Sentry token اختیاری

چون build در job مربوط به CI انجام می‌شود، `SENTRY_AUTH_TOKEN` در صورت نیاز باید از مسیر زیر به‌عنوان Repository Secret ساخته شود:

```text
Repository → Settings → Secrets and variables → Actions → Secrets
```

نبودن آن نباید مانع اجرای برنامه شود؛ فقط upload شدن source mapهای Sentry در build مربوط به CI انجام نمی‌شود. runtime Sentry با DSN موجود در پروژه همچنان فعال است. image نهایی نیز در همان pipeline روی GitHub ساخته می‌شود و همان artifact بدون build مجدد به VPS می‌رسد؛ بنابراین کد deployشده با artifact بررسی‌شده در CI یکسان است.

### ۱۴.۵ فعال‌کردن deploy

بعد از اینکه deploy دستی، SSH، env و Caddy همگی تست شدند:

```text
Repository → Settings → Secrets and variables → Actions → Variables
```

یک Repository Variable بسازید:

```text
Name: DEPLOY_ENABLED
Value: true
```

حالا از GitHub وارد `Actions` شوید، workflow با نام `CI and deploy` را انتخاب و `Run workflow` را روی branch `main` اجرا کنید.

در صورت موفقیت، jobهای `Lint, test, and build`، `Build deployment images` و `Deploy main to production` سبز می‌شوند. راهنمای رسمی Environmentها: [GitHub deployment environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments).

بعد از اولین اجرای موفق، در سرور بررسی کنید commit واقعاً همان commit مورد انتظار است:

```bash
cd /srv/behgamannava
git rev-parse --short HEAD
git status --short
docker compose --env-file .env.production -f compose.prod.yml ps
```

`git status --short` نباید تغییر tracked نشان دهد. `.env.production` به‌دلیل gitignore نمایش داده نمی‌شود.

---

## ۱۵. انتشار نسخه‌های بعدی

روش عادی:

1. تغییرات روی branch جدا انجام شوند.
2. Pull Request ساخته شود.
3. CI سبز شود.
4. اگر Pull Request شامل migration دیتابیس است، قبل از merge backup بگیرید.
5. Pull Request داخل `main` merge شود.
6. GitHub Actions خودکار به سرور SSH می‌زند.
7. سرور `main` را pull می‌کند.
8. Docker image جدید ساخته می‌شود.
9. migration اجرا می‌شود.
10. فقط بعد از موفقیت migration، app جدید healthy می‌شود.

deploy دستی در صورت خرابی GitHub Actions:

```bash
ssh -i ~/.ssh/behgamannava_admin deploy@<SERVER_IP>
cd /srv/behgamannava
git fetch origin main
git checkout main
git pull --ff-only origin main
docker compose --env-file .env.production -f compose.prod.yml up -d --build --wait
curl --fail http://127.0.0.1:3000/api/health
```

---

## ۱۶. تغییر username یا password ادمین

```bash
cd /srv/behgamannava
nano .env.production
```

`ADMIN_USERNAME` و `ADMIN_PASSWORD` را تغییر دهید و سپس seed را اجرا کنید:

```bash
docker compose --env-file .env.production -f compose.prod.yml --profile seed run --rm seed
```

توجه: اگر username را عوض کنید، seed یک user جدید می‌سازد؛ user قبلی خودکار حذف نمی‌شود. تغییر password با username موجود، password همان user را به‌روزرسانی می‌کند.

---

## ۱۷. backup دیتابیس و uploadها

قبل از هر migration مهم و حداقل روزی یک‌بار backup بگیرید.

```bash
cd /srv/behgamannava
sudo install -d -o deploy -g deploy -m 700 /var/backups/behgamannava
BACKUP_DIR=/var/backups/behgamannava
```

### ۱۷.۱ backup دیتابیس

```bash
docker compose --env-file .env.production -f compose.prod.yml exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' > "$BACKUP_DIR/database-$(date +%F-%H%M%S).dump"
```

کنترل کنید آخرین فایل خالی نباشد:

```bash
LATEST_DB_BACKUP=$(ls -1t "$BACKUP_DIR"/database-*.dump | head -n 1)
test -s "$LATEST_DB_BACKUP" && echo "Database backup OK: $LATEST_DB_BACKUP"
```

اگر پیام `Database backup OK` نمایش داده نشد، backup معتبر نیست و نباید به آن اعتماد کنید.

### ۱۷.۲ پیدا کردن نام volume آپلود

```bash
APP_CONTAINER=$(docker compose --env-file .env.production -f compose.prod.yml ps -q app)
UPLOAD_VOLUME=$(docker inspect "$APP_CONTAINER" --format '{{range .Mounts}}{{if eq .Destination "/app/storage/uploads"}}{{.Name}}{{end}}{{end}}')
echo "$UPLOAD_VOLUME"
```

خروجی نباید خالی باشد.

### ۱۷.۳ backup آپلودها

```bash
BACKUP_STAMP=$(date +%F-%H%M%S)
docker run --rm -v "$UPLOAD_VOLUME":/data:ro -v "$BACKUP_DIR":/backup alpine sh -c "tar czf /backup/uploads-$BACKUP_STAMP.tar.gz -C /data ."
test -s "$BACKUP_DIR/uploads-$BACKUP_STAMP.tar.gz" && echo "Upload backup OK"
```

backupها را فقط روی همان VPS نگه ندارید؛ آن‌ها را به storage یا سرور دیگری منتقل کنید.

### ۱۷.۴ زمان‌بندی backup روزانه

دایرکتوری امن backup را آماده کنید:

```bash
sudo install -d -o deploy -g deploy -m 700 /var/backups/behgamannava
sudo nano /usr/local/bin/behgamannava-backup
```

این script را دقیقاً داخل فایل قرار دهید:

```bash
#!/usr/bin/env bash
set -Eeuo pipefail

APP_DIR=/srv/behgamannava
BACKUP_DIR=/var/backups/behgamannava
RETENTION_DAYS=14
STAMP=$(date +%F-%H%M%S)

cd "$APP_DIR"
umask 077

compose=(docker compose --env-file .env.production -f compose.prod.yml)

"${compose[@]}" exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' > "$BACKUP_DIR/database-$STAMP.dump"
test -s "$BACKUP_DIR/database-$STAMP.dump"

app_container=$("${compose[@]}" ps -q app)
test -n "$app_container"

upload_volume=$(docker inspect "$app_container" --format '{{range .Mounts}}{{if eq .Destination "/app/storage/uploads"}}{{.Name}}{{end}}{{end}}')
test -n "$upload_volume"

docker run --rm \
  -v "$upload_volume":/data:ro \
  -v "$BACKUP_DIR":/backup \
  alpine sh -c "tar czf /backup/uploads-$STAMP.tar.gz -C /data ."

test -s "$BACKUP_DIR/uploads-$STAMP.tar.gz"

find "$BACKUP_DIR" -type f -name 'database-*.dump' -mtime +"$RETENTION_DAYS" -delete
find "$BACKUP_DIR" -type f -name 'uploads-*.tar.gz' -mtime +"$RETENTION_DAYS" -delete
```

دسترسی و اجرای آزمایشی:

```bash
sudo chown root:root /usr/local/bin/behgamannava-backup
sudo chmod 755 /usr/local/bin/behgamannava-backup
/usr/local/bin/behgamannava-backup
ls -lh /var/backups/behgamannava
```

اگر اجرای آزمایشی موفق بود، cron کاربر deploy را باز کنید:

```bash
sudo systemctl enable --now cron
crontab -e
```

این خط هر روز ساعت 03:15 backup می‌گیرد:

```cron
15 3 * * * /usr/local/bin/behgamannava-backup >> /var/backups/behgamannava/backup.log 2>&1
```

کنترل cron:

```bash
crontab -l
tail -n 100 /var/backups/behgamannava/backup.log
```

این script فایل‌های قدیمی‌تر از ۱۴ روز را حذف می‌کند، اما هنوز باید نسخه‌ای off-site داشته باشید. خرابی کامل VPS تمام backupهای روی همان دیسک را نیز از بین می‌برد.

---

## ۱۸. restore از backup

Restore داده فعلی را overwrite می‌کند. قبل از انجام آن از وضعیت فعلی نیز backup بگیرید.

backupهای دستی و زمان‌بندی‌شده در `/var/backups/behgamannava` قرار دارند. در فرمان‌های زیر مسیر واقعی فایل انتخابی خود را وارد کنید.

### ۱۸.۱ restore دیتابیس

```bash
cd /srv/behgamannava
DB_BACKUP_FILE=/var/backups/behgamannava/database-YYYY-MM-DD-HHMMSS.dump
test -s "$DB_BACKUP_FILE"
docker compose --env-file .env.production -f compose.prod.yml stop app
docker compose --env-file .env.production -f compose.prod.yml exec -T db sh -c 'pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists --no-owner' < "$DB_BACKUP_FILE"
docker compose --env-file .env.production -f compose.prod.yml run --rm migrate
docker compose --env-file .env.production -f compose.prod.yml up -d --wait app
```

نام `database-YYYY-MM-DD-HHMMSS.dump` را با نام واقعی backup جایگزین کنید.

بعد از restore دیتابیس:

```bash
curl --fail http://127.0.0.1:3000/api/health
docker compose --env-file .env.production -f compose.prod.yml logs --tail=100 app
```

### ۱۸.۲ restore uploadها

```bash
cd /srv/behgamannava
APP_CONTAINER=$(docker compose --env-file .env.production -f compose.prod.yml ps -q app)
UPLOAD_VOLUME=$(docker inspect "$APP_CONTAINER" --format '{{range .Mounts}}{{if eq .Destination "/app/storage/uploads"}}{{.Name}}{{end}}{{end}}')
test -n "$UPLOAD_VOLUME"
docker compose --env-file .env.production -f compose.prod.yml stop app
RESTORE_DIR=/var/backups/behgamannava
RESTORE_FILE=uploads-YYYY-MM-DD-HHMMSS.tar.gz
test -s "$RESTORE_DIR/$RESTORE_FILE"
docker run --rm -v "$UPLOAD_VOLUME":/data alpine sh -c 'find /data -mindepth 1 -maxdepth 1 -exec rm -rf -- {} +'
docker run --rm -v "$UPLOAD_VOLUME":/data -v "$RESTORE_DIR":/backup:ro alpine sh -c "tar xzf /backup/$RESTORE_FILE -C /data"
docker compose --env-file .env.production -f compose.prod.yml up -d --wait app
```

نام `uploads-YYYY-MM-DD-HHMMSS.tar.gz` را با نام واقعی backup جایگزین کنید. فرمان `find` تمام uploadهای فعلی را قبل از restore حذف می‌کند؛ فقط بعد از backup و تأیید `UPLOAD_VOLUME` آن را اجرا کنید.

بعد از restore، login، لیست محصولات و تصاویر را کنترل کنید.

---

## ۱۹. rollback نسخه کد

روش امن این است که commit خراب را در GitHub revert کنید و revert را به `main` بفرستید. CI/CD نسخه قبلی را دوباره deploy می‌کند.

برای rollback موقت و دستی روی سرور:

```bash
cd /srv/behgamannava
git log --oneline -10
git checkout <LAST_GOOD_COMMIT>
docker compose --env-file .env.production -f compose.prod.yml up -d --build --wait
```

بازگشت به main:

```bash
git checkout main
git pull --ff-only origin main
docker compose --env-file .env.production -f compose.prod.yml up -d --build --wait
```

Rollback کد migration دیتابیس را برنمی‌گرداند. برای migration ناسازگار باید از backup دیتابیس restore شود.

---

## ۲۰. مانیتورینگ و نگهداری

وضعیت سرویس‌ها:

```bash
cd /srv/behgamannava
docker compose --env-file .env.production -f compose.prod.yml ps
```

log زنده:

```bash
docker compose --env-file .env.production -f compose.prod.yml logs -f --tail=200 app
```

فضای دیسک:

```bash
df -h
docker system df
```

برای جلوگیری از رشد نامحدود logهای Docker، روی سرور تازه فایل زیر را بررسی کنید:

```bash
sudo nano /etc/docker/daemon.json
```

اگر فایل تنظیمات دیگری ندارد، این محتوا را قرار دهید؛ اگر محتوا دارد، گزینه‌ها را با JSON موجود merge کنید و فایل را overwrite نکنید:

```json
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  }
}
```

اعتبارسنجی و restart داکر:

```bash
sudo dockerd --validate --config-file=/etc/docker/daemon.json
sudo systemctl restart docker
docker compose --env-file .env.production -f compose.prod.yml up -d --wait
```

این تنظیم برای containerهایی که بعد از آن ساخته می‌شوند اعمال می‌شود؛ deploy بعدی containerهای app و migration را recreate می‌کند.

به‌روزرسانی سیستم:

```bash
sudo apt update
sudo apt upgrade -y
```

هیچ‌وقت بدون backup از `docker compose down -v` یا `docker volume rm` استفاده نکنید؛ `-v` داده PostgreSQL و uploadها را حذف می‌کند.

بعد از reboot سرور نیز restart policy باید db و app را برگرداند. یک بار در زمان کنترل‌شده آزمایش کنید:

```bash
sudo reboot
```

پس از اتصال مجدد:

```bash
cd /srv/behgamannava
docker compose --env-file .env.production -f compose.prod.yml ps
curl --fail http://127.0.0.1:3000/api/health
```

---

## ۲۱. عیب‌یابی خطاهای رایج

### app unhealthy است

```bash
docker compose --env-file .env.production -f compose.prod.yml ps -a
docker compose --env-file .env.production -f compose.prod.yml logs --tail=200 app migrate db
curl -i http://127.0.0.1:3000/api/health
```

### خطای `P1000 Authentication failed`

credential فایل `.env.production` با credential داخل volume قدیمی یکسان نیست. تغییر `POSTGRES_PASSWORD` در env، دیتابیس ساخته‌شده را تغییر نمی‌دهد. volume را حذف نکنید. مقدار قبلی را برگردانید یا با دسترسی مدیر PostgreSQL password role را تغییر دهید.

### خطای `role does not exist` یا `database does not exist`

معمولاً volume با `POSTGRES_USER` یا `POSTGRES_DB` دیگری ساخته شده است. اگر داده مهم است، قبل از هر rename یا recreate backup بگیرید.

### login ادمین کار نمی‌کند

1. مطمئن شوید credential مربوط به همان محیط را استفاده می‌کنید.
2. روی production مقادیر `ADMIN_*` از `.env.production` هستند.
3. seed را دوباره اجرا کنید:

```bash
docker compose --env-file .env.production -f compose.prod.yml --profile seed run --rm seed
```

اگر `ADMIN_USERNAME` را تغییر داده‌اید، user قبلی همچنان در دیتابیس وجود دارد و seed یک user جدید می‌سازد. برای حذف user قبلی بدون بررسی داده و دسترسی‌ها، SQL دستی اجرا نکنید.

### login یا فرم تماس خطای Redis می‌دهد

health دیتابیس ممکن است همچنان `200` باشد، چون health endpoint فقط PostgreSQL را بررسی می‌کند. این موارد را کنترل کنید:

```bash
docker compose --env-file .env.production -f compose.prod.yml logs --tail=200 app
```

سپس در Upstash Console مطمئن شوید database فعال است و مقادیر Standard REST URL و Standard REST Token دقیقاً در `.env.production` قرار گرفته‌اند. بعد از تغییر env، app را recreate کنید:

```bash
docker compose --env-file .env.production -f compose.prod.yml up -d --force-recreate app
docker compose --env-file .env.production -f compose.prod.yml ps
```

### upload انجام می‌شود ولی تصویر نمایش داده نمی‌شود

```bash
docker compose --env-file .env.production -f compose.prod.yml logs --tail=200 app
docker compose --env-file .env.production -f compose.prod.yml exec app ls -lah /app/storage/uploads
curl -I https://<DOMAIN>/uploads/<IMAGE_KEY>
```

### Caddy certificate نمی‌گیرد

```bash
dig +short <DOMAIN> A
sudo ufw status
sudo ss -ltnp | grep -E ':80|:443'
sudo journalctl -u caddy --no-pager -n 200
```

DNS باید به IP سرور اشاره کند و پورت‌های 80 و 443 باز باشند.

### GitHub Actions نمی‌تواند SSH بزند

```bash
ssh -i ~/.ssh/github_actions_behgamannava deploy@<SERVER_IP> 'echo connected'
```

سپس `DEPLOY_HOST`, `DEPLOY_PORT`, `DEPLOY_USER`, private key و known_hosts را دوباره کنترل کنید.

### deploy job در GitHub skip می‌شود

Repository Variable زیر وجود ندارد یا مقدار آن دقیقاً `true` نیست:

```text
DEPLOY_ENABLED=true
```

اگر job اجرا می‌شود ولی secretها خالی هستند، بررسی کنید secretها داخل Environment دقیقاً با نام `production` یا در Repository Secrets ساخته شده باشند. نام Secretها به حروف کوچک و بزرگ حساس نیست، اما spelling باید دقیق باشد.

### هنگام deploy روی VPS عبارت `npm ci` یا `next build` دیده می‌شود

workflow فعلی نباید هیچ buildای روی VPS انجام دهد. ابتدا مطمئن شوید branch `main` شامل آخرین `.github/workflows/pipeline.yml` است و job جدید `Build deployment images` اجرا شده است. job انتشار باید artifact را منتقل کند و سپس فقط `docker load` و `docker compose up --no-build` را اجرا کند.

اگر VPS از قبل تحت فشار بوده است، وضعیت فعلی را بررسی کنید:

```bash
free -h
df -h
docker system df
```

برای این پروژه 4GB RAM پیشنهاد شده است. اگر VPS حافظه کمتری دارد، plan را ارتقا دهید یا یک swap محدود و مانیتورشده بسازید؛ تکیه دائمی روی swap جای RAM کافی را نمی‌گیرد.

### backup زمان‌بندی‌شده اجرا نمی‌شود

```bash
crontab -l
ls -lah /var/backups/behgamannava
tail -n 200 /var/backups/behgamannava/backup.log
/usr/local/bin/behgamannava-backup
```

کاربر `deploy` باید عضو group داکر باشد و اجرای دستی script بدون خطا تمام شود.

### دیسک پر شده است

```bash
df -h
docker system df
```

ابتدا log و imageهای بلااستفاده را بررسی کنید. volumeها را حذف نکنید. فرمان‌های prune را بدون شناخت محتوایی که حذف می‌کنند اجرا نکنید.

---

## ۲۲. چک‌لیست نهایی موفقیت deploy

- [ ] CI روی `main` سبز است.
- [ ] E2E حداقل یک بار در محیط local/test پاس شده است.
- [ ] `db` و `app` در Compose healthy هستند.
- [ ] `migrate` با exit code صفر تمام شده است.
- [ ] `https://<DOMAIN>` باز می‌شود.
- [ ] مرورگر certificate معتبر نشان می‌دهد.
- [ ] `/api/health` پاسخ `200` می‌دهد.
- [ ] login ادمین کار می‌کند.
- [ ] ایجاد، ویرایش و حذف محصول کار می‌کند.
- [ ] ایجاد، ویرایش و حذف خدمت کار می‌کند.
- [ ] upload تصویر و نمایش `/uploads/...` کار می‌کند.
- [ ] فرم تماس و پنل پیام‌ها کار می‌کنند.
- [ ] rate limit ورود و فرم تماس با Redis production خطای اتصال ندارند.
- [ ] backup دیتابیس ساخته و به محل دیگری منتقل شده است.
- [ ] backup uploadها ساخته و به محل دیگری منتقل شده است.
- [ ] restore یک backup در محیط غیرproduction آزمایش شده است.
- [ ] cron روزانه backup و retention آن کنترل شده است.
- [ ] بعد از reboot آزمایشی، db و app دوباره healthy شده‌اند.
- [ ] `DEPLOY_ENABLED=true` فقط بعد از deploy دستی موفق فعال شده است.

اگر تمام موارد بالا تأیید شده‌اند، استقرار کامل است.
