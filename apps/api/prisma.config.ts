import 'dotenv/config';
import { defineConfig } from 'prisma/config';

const defaultDatabaseUrl =
  'postgresql://postgres:postgres@localhost:5432/himma_dev?schema=public';
const defaultShadowDatabaseUrl =
  'postgresql://postgres:postgres@localhost:5432/himma_shadow?schema=public';

export default defineConfig({
  schema: './prisma/schema',
  migrations: {
    path: './prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: process.env.DATABASE_URL ?? defaultDatabaseUrl,
    shadowDatabaseUrl:
      process.env.DATABASE_SHADOW_URL ?? defaultShadowDatabaseUrl,
  },
});
