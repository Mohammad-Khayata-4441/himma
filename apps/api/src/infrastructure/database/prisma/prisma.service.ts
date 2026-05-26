import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from 'prisma/client';
import { createPrismaClientOptions } from './prisma-client-options';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    super(createPrismaClientOptions());
  }

  async onModuleInit(): Promise<void> {
    if (
      process.env.NODE_ENV === 'test' ||
      process.env.PRISMA_DISABLE_CONNECT === 'true'
    ) {
      return;
    }

    await this.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    if (
      process.env.NODE_ENV === 'test' ||
      process.env.PRISMA_DISABLE_CONNECT === 'true'
    ) {
      return;
    }

    await this.$disconnect();
  }
}
