import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { AuthModule } from '@business/auth/auth.module';
import { AdminModule } from '@business/admin/admin.module';
import { AuthoritiesModule } from '@business/authorities/authorities.module';
import { CasesModule } from '@business/cases/cases.module';
import { FilesModule } from '@business/files/files.module';
import { ContributionsModule } from '@business/contributions/contributions.module';
import { FinanceModule } from '@business/finance/finance.module';
import { HealthModule } from '@business/health/health.module';
import { InitiativesModule } from '@business/initiatives/initiatives.module';
import { LocationsModule } from '@business/locations/locations.module';
import { NotificationsModule } from '@business/notifications/notifications.module';
import { ResourcesModule } from '@business/resources/resources.module';
import { UsersModule } from '@business/users/users.module';
import { PrismaModule } from 'src/infrastructure/database/prisma/prisma.module';
import { configuration } from '@shared/config/configuration';
import { validateEnv } from '@shared/config/env.validation';
import { AllExceptionsFilter } from '@shared/filters/all-exceptions.filter';
import { TransformInterceptor } from '@shared/interceptors/transform.interceptor';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';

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
    EventEmitterModule.forRoot(),
    PrismaModule,
    HealthModule,
    AuthModule,
    AdminModule,
    UsersModule,
    AuthoritiesModule,
    LocationsModule,
    ResourcesModule,
    CasesModule,
    InitiativesModule,
    ContributionsModule,
    FilesModule,
    FinanceModule,
    NotificationsModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
  ],
})
export class AppModule {}