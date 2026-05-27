import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  APP_NAME: z.string().min(1).default('Himma API'),
  APP_DESCRIPTION: z
    .string()
    .min(1)
    .default('Community action and case coordination backend API'),
  APP_VERSION: z.string().min(1).default('1.0.0'),
  APP_URL: z.string().url().default('http://localhost:3000'),
  API_PREFIX: z.string().min(1).default('api'),
  SWAGGER_PATH: z.string().min(1).default('docs'),
  DATABASE_URL: z
    .string()
    .min(1)
    .default(
      'postgresql://postgres:postgres@localhost:5432/himma_dev?schema=public',
    ),
  DATABASE_DIRECT_URL: z
    .string()
    .min(1)
    .default(
      'postgresql://postgres:postgres@localhost:5432/himma_dev?schema=public',
    ),
  DATABASE_SHADOW_URL: z
    .string()
    .min(1)
    .default(
      'postgresql://postgres:postgres@localhost:5432/himma_shadow?schema=public',
    ),
  PRISMA_DISABLE_CONNECT: z.enum(['true', 'false']).optional().default('false'),
  LOG_LEVEL: z
    .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
    .default('info'),
  JWT_SECRET: z.string().min(1).default('himma-dev-jwt-secret-change-in-production'),
  JWT_EXPIRES_IN: z.string().min(1).default('15m'),
  JWT_REFRESH_SECRET: z.string().min(1).default('himma-dev-refresh-secret-change-in-production'),
  JWT_REFRESH_EXPIRES_IN: z.string().min(1).default('7d'),
  BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(4).max(20).default(10),
  REDIS_HOST: z.string().min(1).default('localhost'),
  REDIS_PORT: z.coerce.number().int().positive().default(6379),
  REDIS_PASSWORD: z.string().optional(),
});

export type AppEnv = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): AppEnv {
  return envSchema.parse(config);
}
