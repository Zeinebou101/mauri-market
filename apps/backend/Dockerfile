FROM node:24-slim

# Same pnpm version as in the root package.json ("packageManager")
RUN npm install -g pnpm@12.28.0

WORKDIR /app

ENV NODE_ENV=production

# 1. Only the files pnpm needs to resolve dependencies (kept in a cached layer)
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/backend/package.json apps/backend/
COPY packages/shared/package.json packages/shared/
RUN pnpm install --frozen-lockfile --filter backend...

# 2. Then the source code
COPY apps/backend apps/backend
COPY packages/shared packages/shared

WORKDIR /app/apps/backend
EXPOSE 4000
ENTRYPOINT ["pnpm", "start"]
