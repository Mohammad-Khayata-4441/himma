import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/infrastructure/database/prisma/prisma.service';

@Injectable()
export class ResourcesService {
  constructor(private readonly prismaService: PrismaService) {}

  private get db() {
    return this.prismaService.client;
  }

  async findAllResources() {
    const resources = await this.db.resource.findMany({
      orderBy: { name: 'asc' },
    });

    return resources.map((r: Record<string, unknown>) => ({
      id: (r.id as bigint).toString(),
      name: r.name as string,
      type: r.type as string,
      category: r.category as string,
      unit: r.unit as string,
      description: r.description as string | null,
    }));
  }

  async findAllCurrencies() {
    const currencies = await this.db.currency.findMany({
      orderBy: { code: 'asc' },
    });

    return currencies.map((c: Record<string, unknown>) => ({
      code: c.code as string,
      name: c.name as string,
      symbol: c.symbol as string | null,
    }));
  }
}