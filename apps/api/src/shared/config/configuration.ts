export const configuration = () => ({
  app: {
    env: process.env.NODE_ENV ?? 'development',
    port: Number(process.env.PORT ?? 3000),
    name: process.env.APP_NAME ?? 'Himma API',
    description:
      process.env.APP_DESCRIPTION ??
      'Community action and case coordination backend API',
    version: process.env.APP_VERSION ?? '1.0.0',
    url: process.env.APP_URL ?? 'http://localhost:3000',
    apiPrefix: process.env.API_PREFIX ?? 'api',
    swaggerPath: process.env.SWAGGER_PATH ?? 'docs',
  },
  database: {
    url:
      process.env.DATABASE_URL ??
      'postgresql://postgres:postgres@localhost:5432/himma_dev?schema=public',
    directUrl:
      process.env.DATABASE_DIRECT_URL ??
      'postgresql://postgres:postgres@localhost:5432/himma_dev?schema=public',
    shadowUrl:
      process.env.DATABASE_SHADOW_URL ??
      'postgresql://postgres:postgres@localhost:5432/himma_shadow?schema=public',
    disableConnect: process.env.PRISMA_DISABLE_CONNECT === 'true',
  },
});
