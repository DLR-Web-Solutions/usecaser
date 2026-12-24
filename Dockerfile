# Usecaser — Bun + Vite + SQLite single-container image

FROM oven/bun:1.2-alpine AS deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

FROM oven/bun:1.2-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN bun run build

FROM oven/bun:1.2-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV DATABASE_URL=/app/data/usecaser.sqlite
COPY --from=deps /app/node_modules ./node_modules
COPY package.json bun.lock ./
COPY src/server ./src/server
COPY src/shared ./src/shared
COPY --from=builder /app/dist ./dist
RUN mkdir -p /app/data

EXPOSE 3000
CMD ["bun", "src/server/index.ts"]
