import { PrismaPg } from '@prisma/adapter-pg';

const defaultDatabaseUrl =
  'postgresql://postgres:postgres@localhost:5432/himma_dev?schema=public';

export function createPrismaClientOptions() {
  return {
    adapter: new PrismaPg(process.env.DATABASE_URL ?? defaultDatabaseUrl),
  };
}
