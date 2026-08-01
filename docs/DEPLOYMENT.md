# راهنمای صفر تا صد تست و Deploy پروژه بهگامان نوا

این سند برای کسی نوشته شده که هیچ تجربه قبلی از deploy ندارد. اگر مراحل را به‌ترتیب انجام دهید، بدون Agent هم می‌توانید پروژه را روی یک VPS اجرا، به دامنه متصل، HTTPS را فعال، CI/CD را راه‌اندازی، backup تهیه و نسخه جدید منتشر کنید.

> هر عبارتی مثل `<SERVER_IP>` یا `<DOMAIN>` یک placeholder است. خود علامت‌های `<` و `>` را وارد نکنید و مقدار واقعی را جایگزین کنید.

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
POSTGRES_DB=behgamandb
POSTGRES_USER=behgaman
POSTGRES_PASSWORD=<RANDOM_DATABASE_PASSWORD>
DATABASE_URL=postgresql://behgaman:<RANDOM_DATABASE_PASSWORD>@localhost:5432/behgamandb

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

Pull Request مربوط به branch `chore/production-readiness` را باز کنید، منتظر سبزشدن CI بمانید و آن را داخل `main` merge کنید.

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
apt install -y git curl ca-certificates nano ufw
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
- `DATABASE_URL` را اضافه نکنید؛ Compose آن را می‌سازد.
- متغیرهای storage را اضافه نکنید؛ Compose آن‌ها را می‌سازد.
- فایل را commit نکنید.
- تغییر `POSTGRES_PASSWORD` بعد از ساخته‌شدن volume، password دیتابیس موجود را خودکار عوض نمی‌کند.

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

- Pull Request: lint، unit test، integration test و build
- push به `main`: همان CI و در صورت فعال‌بودن deploy، انتشار روی VPS
- deploy فقط وقتی `DEPLOY_ENABLED=true` باشد

### ۱۴.۱ ساخت SSH key مخصوص GitHub Actions

این کلید را روی کامپیوتر امن خودتان بسازید، نه داخل repository:

```bash
ssh-keygen -t ed25519 -C "github-actions-behgamannava" -f ./github_actions_behgamannava -N ""
```

public key را روی سرور نصب کنید:

```bash
ssh-copy-id -i ./github_actions_behgamannava.pub deploy@<SERVER_IP>
```

تست:

```bash
ssh -i ./github_actions_behgamannava deploy@<SERVER_IP> 'whoami && cd /srv/behgamannava && git status'
```

باید `deploy` و وضعیت repository را نمایش دهد.

### ۱۴.۲ ساخت known_hosts تأییدشده

روی سرور fingerprint را ببینید:

```bash
sudo ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
```

روی کامپیوتر خودتان:

```bash
ssh-keyscan -H -p 22 <SERVER_IP> > github_actions_known_hosts
ssh-keygen -lf github_actions_known_hosts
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
| `DEPLOY_KNOWN_HOSTS` | تمام محتوای `github_actions_known_hosts` |

private key را نمایش دهید و کامل کپی کنید:

```bash
cat ./github_actions_behgamannava
```

بعد از ثبت Secret، فایل‌های key را در جای امن نگه دارید و هرگز commit نکنید.

### ۱۴.۴ Sentry token اختیاری

چون build در job مربوط به CI انجام می‌شود، `SENTRY_AUTH_TOKEN` در صورت نیاز باید از مسیر زیر به‌عنوان Repository Secret ساخته شود:

```text
Repository → Settings → Secrets and variables → Actions → Secrets
```

نبودن آن نباید مانع اجرای برنامه شود؛ فقط upload شدن source mapهای Sentry انجام نمی‌شود.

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

در صورت موفقیت، jobهای `Lint, test, and build` و `Deploy main to production` سبز می‌شوند. راهنمای رسمی Environmentها: [GitHub deployment environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments).

---

## ۱۵. انتشار نسخه‌های بعدی

روش عادی:

1. تغییرات روی branch جدا انجام شوند.
2. Pull Request ساخته شود.
3. CI سبز شود.
4. Pull Request داخل `main` merge شود.
5. GitHub Actions خودکار به سرور SSH می‌زند.
6. سرور `main` را pull می‌کند.
7. Docker image جدید ساخته می‌شود.
8. migration اجرا می‌شود.
9. فقط بعد از موفقیت migration، app جدید healthy می‌شود.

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
mkdir -p backups
chmod 700 backups
```

### ۱۷.۱ backup دیتابیس

```bash
docker compose --env-file .env.production -f compose.prod.yml exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' > "backups/database-$(date +%F-%H%M%S).dump"
```

کنترل فایل:

```bash
ls -lh backups/
```

### ۱۷.۲ پیدا کردن نام volume آپلود

```bash
APP_CONTAINER=$(docker compose --env-file .env.production -f compose.prod.yml ps -q app)
UPLOAD_VOLUME=$(docker inspect "$APP_CONTAINER" --format '{{range .Mounts}}{{if eq .Destination "/app/storage/uploads"}}{{.Name}}{{end}}{{end}}')
echo "$UPLOAD_VOLUME"
```

خروجی نباید خالی باشد.

### ۱۷.۳ backup آپلودها

```bash
docker run --rm -v "$UPLOAD_VOLUME":/data:ro -v "$PWD/backups":/backup alpine sh -c 'tar czf /backup/uploads-latest.tar.gz -C /data .'
```

backupها را فقط روی همان VPS نگه ندارید؛ آن‌ها را به storage یا سرور دیگری منتقل کنید.

---

## ۱۸. restore از backup

Restore داده فعلی را overwrite می‌کند. قبل از انجام آن از وضعیت فعلی نیز backup بگیرید.

### ۱۸.۱ restore دیتابیس

```bash
cd /srv/behgamannava
docker compose --env-file .env.production -f compose.prod.yml stop app
docker compose --env-file .env.production -f compose.prod.yml exec -T db sh -c 'pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists --no-owner' < backups/<DATABASE_BACKUP_FILE>.dump
docker compose --env-file .env.production -f compose.prod.yml up -d --wait app
```

### ۱۸.۲ restore uploadها

```bash
APP_CONTAINER=$(docker compose --env-file .env.production -f compose.prod.yml ps -q app)
UPLOAD_VOLUME=$(docker inspect "$APP_CONTAINER" --format '{{range .Mounts}}{{if eq .Destination "/app/storage/uploads"}}{{.Name}}{{end}}{{end}}')
docker compose --env-file .env.production -f compose.prod.yml stop app
docker run --rm -v "$UPLOAD_VOLUME":/data -v "$PWD/backups":/backup alpine sh -c 'tar xzf /backup/<UPLOAD_BACKUP_FILE>.tar.gz -C /data'
docker compose --env-file .env.production -f compose.prod.yml up -d --wait app
```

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

به‌روزرسانی سیستم:

```bash
sudo apt update
sudo apt upgrade -y
```

هیچ‌وقت بدون backup از `docker compose down -v` یا `docker volume rm` استفاده نکنید؛ `-v` داده PostgreSQL و uploadها را حذف می‌کند.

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
ssh -i ./github_actions_behgamannava deploy@<SERVER_IP> 'echo connected'
```

سپس `DEPLOY_HOST`, `DEPLOY_PORT`, `DEPLOY_USER`, private key و known_hosts را دوباره کنترل کنید.

### deploy job در GitHub skip می‌شود

Repository Variable زیر وجود ندارد یا مقدار آن دقیقاً `true` نیست:

```text
DEPLOY_ENABLED=true
```

### دیسک پر شده است

```bash
df -h
docker system df
```

ابتدا log و imageهای بلااستفاده را بررسی کنید. volumeها را حذف نکنید. فرمان‌های prune را بدون شناخت محتوایی که حذف می‌کنند اجرا نکنید.

---

## ۲۲. چک‌لیست نهایی موفقیت deploy

- [ ] CI روی `main` سبز است.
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
- [ ] backup دیتابیس ساخته و به محل دیگری منتقل شده است.
- [ ] backup uploadها ساخته و به محل دیگری منتقل شده است.
- [ ] `DEPLOY_ENABLED=true` فقط بعد از deploy دستی موفق فعال شده است.

اگر تمام موارد بالا تأیید شده‌اند، استقرار کامل است.
