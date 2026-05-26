# Himma Monorepo

Backend workspace for the Himma platform. The API lives in [apps/api](c:\Users\LOQ\Desktop\workspace\himma\apps\api) and is built with NestJS, PostgreSQL, Prisma ORM, and Swagger.

## Stack

- NestJS `11.1.18`
- Prisma ORM `7.7.0`
- PostgreSQL
- pnpm workspaces + Turborepo

## Workspace Commands

```bash
pnpm install
pnpm dev:api
pnpm build
pnpm lint
pnpm check-types
```

## Database Workflow

Copy [apps/api/.env.example](c:\Users\LOQ\Desktop\workspace\himma\apps\api\.env.example) to `apps/api/.env` and adjust the PostgreSQL URLs before running database commands.

### Development

```bash
pnpm db:generate
pnpm db:migrate:dev -- --name init
pnpm db:seed
```

Useful alternatives:

```bash
pnpm --filter api db:push
pnpm --filter api db:migrate:reset
pnpm --filter api db:studio
```

### Production

Build and deploy generated migrations only:

```bash
pnpm db:generate
pnpm db:migrate:deploy
pnpm --filter api db:seed:prod
```

## API

When the API is running:

- Swagger UI: `http://localhost:3000/docs`
- Health endpoint: `http://localhost:3000/api/v1/health`
