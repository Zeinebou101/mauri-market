# my-monorepo

A simple monorepo with a **Next.js** frontend, an **Express.js** backend, and a **shared package** for types and utilities. It is managed with **pnpm workspaces** and **Turborepo**.

## Tech stack

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS 4
- **Backend:** Express 5, TypeScript, run with `tsx`
- **Shared:** TypeScript package (`@repo/shared`) used by both apps
- **Tooling:** pnpm workspaces, Turborepo, Prettier

## Project structure

```
my-monorepo/
├── apps/
│   ├── frontend/        # Next.js app (http://localhost:3000)
│   └── backend/         # Express API (http://localhost:4000)
├── packages/
│   └── shared/          # Shared types and constants (@repo/shared)
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

## Prerequisites

- [Node.js](https://nodejs.org/) (LTS or newer)
- [pnpm](https://pnpm.io/installation)

Check your versions:

```bash
node -v
pnpm -v
```

## Getting started

Clone the repository and install all dependencies from the root:

```bash
git clone https://github.com/Zeinebou101/mauri-market.git
cd my-monorepo
pnpm install
```

If pnpm reports ignored build scripts (for example `esbuild`), run:

```bash
pnpm approve-builds
```

## Running the project

Start the frontend and the backend together:

```bash
pnpm dev
```

| App      | URL                                   |
| -------- | ------------------------------------- |
| Frontend | http://localhost:3000                 |
| Backend  | http://localhost:4000/api/health      |

To run only one app:

```bash
pnpm --filter frontend dev
pnpm --filter backend dev
```

When everything works, the home page displays **"Hello, John (john@example.com)"**, fetched from the backend and typed with the shared `User` interface.

## Run with Docker

Requirements: Docker Desktop.

​```bash
docker compose up --build
​```

- Frontend: http://localhost:3000
- Backend: http://localhost:4000/api/health
- Database: PostgreSQL, port 5433 on the host

## Image upload

Product images and store logos are stored on [Cloudinary](https://cloudinary.com) (free plan).

1. Create a free account and copy the cloud name, API key and API secret from the dashboard.
2. Add `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` to `apps/backend/.env` (and to the `.env` at the root for Docker).
3. Restart the backend.

Without these values the app still works: images can be added as links.

## Available scripts

Run these from the root:

| Command             | Description                              |
| ------------------- | ---------------------------------------- |
| `pnpm dev`          | Start all apps in development mode      |
| `pnpm build`        | Build all apps                           |
| `pnpm lint`         | Lint all apps                            |
| `pnpm check-types`  | Type-check all packages                  |
| `pnpm format`       | Format code with Prettier                |

## API

### `GET /api/health`

Returns the server status, the app name and a sample user.

```json
{
  "status": "ok",
  "app": "My Monorepo",
  "user": {
    "id": "1",
    "name": "John",
    "email": "john@example.com"
  }
}
```

## Shared package

`@repo/shared` lives in `packages/shared` and is linked to both apps as a workspace dependency (`workspace:*`).

Add types or constants in `packages/shared/src`, export them from `src/index.ts`, then import them in either app:

```ts
import type { User } from "@repo/shared";
import { APP_NAME } from "@repo/shared";
```

The frontend transpiles this package through `transpilePackages` in `apps/frontend/next.config.ts`.

## Adding a dependency

Always target a specific workspace with `--filter`:

```bash
pnpm --filter frontend add <package>
pnpm --filter backend add <package>
pnpm add -D -w <package>      # dev dependency at the root
```

## Git workflow

- `main` holds the stable code.
- Each feature is developed on its own branch (for example `feat/frontend`, `feat/backend`).
- Changes are merged into `main` through a pull request.

## Notes

- The backend URL (`http://localhost:4000`) is hard-coded in the frontend for now. It should move to an environment variable later.
- CORS is open to all origins, which is fine for local development only.