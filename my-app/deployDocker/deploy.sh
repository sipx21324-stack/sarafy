#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

if [[ ! -f .env ]]; then
  cp .env.example .env
  echo "Created .env — edit POSTGRES_PASSWORD, JWT_SECRET, WALLET_ENCRYPTION_KEY before production."
fi

# توقف PM2 روی همان پورت‌ها (اختیاری)
if command -v pm2 >/dev/null 2>&1; then
  pm2 stop sarafy-dashboard bank-api 2>/dev/null || true
fi
fuser -k 80/tcp 3005/tcp 5000/tcp 2>/dev/null || true

echo "==> docker compose build & up"
docker compose up -d --build

echo ""
echo "Stack:"
docker compose ps
echo ""
echo "  http://dashboard.atmp.xyz  (DNS → این سرور، پورت 80)"
echo "  Health: curl -H 'Host: dashboard.atmp.xyz' http://127.0.0.1/api/v1/exchange/health"
echo ""
echo "Logs:  docker compose logs -f"
echo "Down:  docker compose down"
echo "SSL:   certbot روی host یا reverse proxy جلوی nginx"
