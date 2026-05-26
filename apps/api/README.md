# Himma API

NestJS API using a domain-based structure:

- `src/shared`: shared config and common cross-cutting setup
- `src/infra`: infrastructure concerns such as Prisma integration
- `src/business`: business domains and feature modules

## Main Commands

```bash
pnpm start:dev
pnpm build
pnpm lint
pnpm check-types
pnpm test
pnpm test:e2e
```

## Prisma Commands

```bash
pnpm db:generate
pnpm db:format
pnpm db:validate
pnpm db:migrate:dev -- --name init
pnpm db:migrate:deploy
pnpm db:seed
pnpm db:studio
```

## Prisma Layout

- [prisma.config.ts](c:\Users\LOQ\Desktop\workspace\himma\apps\api\prisma.config.ts): Prisma CLI configuration
- [prisma/schema](c:\Users\LOQ\Desktop\workspace\himma\apps\api\prisma\schema): multi-file schema definition
- [prisma/schema/overview.md](c:\Users\LOQ\Desktop\workspace\himma\apps\api\prisma\schema\overview.md): full schema overview and model map
- [prisma/seed.ts](c:\Users\LOQ\Desktop\workspace\himma\apps\api\prisma\seed.ts): deterministic starter data seed

## Notes

- Generated Prisma client is emitted into `src/generated/prisma`
- Swagger is available at `/docs`
- API versioning is URI based under `/api/v1`
