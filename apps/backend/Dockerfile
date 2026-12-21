FROM node:24-slim

# Same pnpm version as in the root package.json ("packageManager")
RUN npm install -g pnpm@12.28.0

WORKDIR /app

# 1. Only the files pnpm needs to resolve dependencies (kept in a cached layer)
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/backend/package.json apps/backend/
COPY apps/frontend/package.json apps/frontend/
COPY packages/shared/package.json packages/shared/
RUN pnpm install --frozen-lockfile --filter backend...

# 2. Then the source code
COPY apps/backend apps/backend
COPY packages/shared packages/shared

ENV NODE_ENV=production
WORKDIR /app/apps/backend
EXPOSE 4000
CMD ["pnpm", "start"]