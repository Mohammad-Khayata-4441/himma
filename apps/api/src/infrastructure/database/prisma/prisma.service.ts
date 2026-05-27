import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from 'src/generated/prisma';
import { createPrismaClientOptions } from './prisma-client-options';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private _client: PrismaClient;

  constructor() {
    this._client = new PrismaClient(createPrismaClientOptions());
  }

  async onModuleInit(): Promise<void> {
    if (
      process.env.NODE_ENV === 'test' ||
      process.env.PRISMA_DISABLE_CONNECT === 'true'
    ) {
      return;
    }

    await this._client.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    if (
      process.env.NODE_ENV === 'test' ||
      process.env.PRISMA_DISABLE_CONNECT === 'true'
    ) {
      return;
    }

    await this._client.$disconnect();
  }

  get client(): PrismaClient {
    return this._client;
  }
}