# deployDocker — dashboard.atmp.xyz

استک کامل Docker: **PostgreSQL + Nest API + Sarafy Next.js + Nginx**

## پیش‌نیاز

- Docker + Docker Compose
- DNS: `dashboard.atmp.xyz` → IP سرور
- پورت **80** آزاد (یا `HTTP_PORT` در `.env`)

## شروع

```bash
cd /root/app/sarafy/my-app/deployDocker
cp .env.example .env
# ویرایش .env — حداقل POSTGRES_PASSWORD و JWT_SECRET

./deploy.sh
```

## سرویس‌ها

| سرویس | نقش |
|--------|-----|
| `postgres` | دیتابیس |
| `bank-api` | Nest API (`/api/v1`) |
| `sarafy` | فرانت Next.js |
| `nginx` | `dashboard.atmp.xyz` → sarafy + `/api/v1` → bank-api |

## دستورات

```bash
docker compose ps
docker compose logs -f sarafy
docker compose logs -f bank-api
docker compose restart nginx
docker compose down          # توقف
docker compose down -v       # توقف + حذف volume دیتابیس
```

## SSL

```bash
# روی host (nginx جدا) یا certbot با mount volume — مثال ساده با certbot standalone:
sudo certbot certonly --standalone -d dashboard.atmp.xyz
# سپس ssl block به nginx/conf اضافه کنید
```

## Market data

`MARKET_DATA_UPSTREAM` پیش‌فرض به `host.docker.internal:5010` اشاره می‌کند (Zero Market روی host).
