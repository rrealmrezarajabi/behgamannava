# syntax=docker/dockerfile:1

FROM node:24-alpine AS base

WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS dependencies

COPY package.json package-lock.json ./
RUN npm ci

FROM base AS builder

COPY --from=dependencies /app/node_modules ./node_modules
COPY . .

# Prisma validates the URL while loading its config but does not connect during generation.
RUN DATABASE_URL=postgresql://unused:unused@127.0.0.1:5432/unused npx prisma generate
RUN npm run build

FROM base AS migrator

COPY --from=dependencies --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node package.json package-lock.json prisma.config.ts tsconfig.json ./
COPY --chown=node:node prisma ./prisma
COPY --from=builder --chown=node:node /app/app/generated/prisma ./app/generated/prisma

USER node

CMD ["npx", "prisma", "migrate", "deploy"]

FROM base AS runner

ENV NODE_ENV=production \
    HOSTNAME=0.0.0.0 \
    PORT=3000

COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static

# Keep the complete platform-specific Sharp runtime. This is intentionally
# copied after the standalone output because Next's file tracer can omit the
# libvips shared library and otherwise disable image optimization at runtime.
COPY --from=dependencies --chown=node:node /app/node_modules/sharp ./node_modules/sharp
COPY --from=dependencies --chown=node:node /app/node_modules/@img ./node_modules/@img

RUN node -e "const sharp = require('sharp'); sharp({ create: { width: 1, height: 1, channels: 4, background: '#000000' } }).webp().toBuffer().catch((error) => { console.error(error); process.exit(1) })"

RUN mkdir -p /app/storage/uploads && chown -R node:node /app/storage

USER node

EXPOSE 3000

CMD ["node", "server.js"]
