import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';
import { AuthoritiesModule } from '@business/authorities/authorities.module';
import { CasesModule } from '@business/cases/cases.module';
import { FilesModule } from '@business/files/files.module';
import { FinanceModule } from '@business/finance/finance.module';
import { HealthModule } from '@business/health/health.module';
import { InitiativesModule } from '@business/initiatives/initiatives.module';
import { LocationsModule } from '@business/locations/locations.module';
import { ResourcesModule } from '@business/resources/resources.module';
import { UsersModule } from '@business/users/users.module';
import { PrismaModule } from 'src/infrastructure/database/prisma/prisma.module';
import { configuration } from '@shared/config/configuration';
import { validateEnv } from '@shared/config/env.validation';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      expandVariables: true,
      load: [configuration],
      validate: validateEnv,
    }),
    LoggerModule.forRootAsync({
      useFactory: () => ({
        pinoHttp: {
          level: process.env.LOG_LEVEL ?? 'info',
          autoLogging: true,
          transport:
            process.env.NODE_ENV === 'development'
              ? {
                  target: 'pino-pretty',
                  options: {
                    singleLine: true,
                    colorize: true,
                  },
                }
              : undefined,
        },
      }),
    }),
    PrismaModule,
    HealthModule,
    UsersModule,
    AuthoritiesModule,
    LocationsModule,
    ResourcesModule,
    CasesModule,
    InitiativesModule,
    FilesModule,
    FinanceModule,
  ],
})
export class AppModule {}
