# Sarafy Next.js — production image (standalone)
#
# Build from repo root (charting_library lives in auto-trade):
#   docker build -f sarafy/my-app/Dockerfile -t sarafy-dashboard .
#
# Run:
#   docker run --rm -p 3005:3005 \
#     -e NEST_API_URL=http://host.docker.internal:5000/api/v1 \
#     -e MARKET_DATA_UPSTREAM=http://host.docker.internal:5010 \
#     sarafy-dashboard

FROM node:20-alpine AS base
RUN apk add --no-cache libc6-compat
WORKDIR /app

FROM base AS deps
COPY sarafy/my-app/package.json sarafy/my-app/package-lock.json ./
RUN npm ci

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY sarafy/my-app/ ./

# Dev uses symlink → copy real TradingView bundle for the image
COPY auto-trade/my-app/public/charting_library ./public/charting_library

ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

RUN npm run build

FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3005
ENV HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 --ingroup nodejs nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3005

CMD ["node", "server.js"]
