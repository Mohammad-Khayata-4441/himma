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
  jwt: {
    secret: process.env.JWT_SECRET ?? 'himma-dev-jwt-secret-change-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN ?? '15m',
    refreshSecret: process.env.JWT_REFRESH_SECRET ?? 'himma-dev-refresh-secret-change-in-production',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '7d',
  },
  bcrypt: {
    saltRounds: Number(process.env.BCRYPT_SALT_ROUNDS ?? 10),
  },
  redis: {
    host: process.env.REDIS_HOST ?? 'localhost',
    port: Number(process.env.REDIS_PORT ?? 6379),
    password: process.env.REDIS_PASSWORD ?? undefined,
  },
});
