import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/infrastructure/database/prisma/prisma.service';

@Injectable()
export class LocationsService {
  constructor(private readonly prismaService: PrismaService) {}

  private get db() {
    return this.prismaService.client;
  }

  async findAllCities() {
    const cities = await this.db.city.findMany({
      orderBy: { name: 'asc' },
      include: { neighborhoods: { orderBy: { name: 'asc' } } },
    });

    return cities.map((city: Record<string, unknown>) => ({
      id: (city.id as bigint).toString(),
      name: city.name as string,
      slug: city.slug as string,
      neighborhoods: ((city.neighborhoods as Record<string, unknown>[]) ?? []).map((n: Record<string, unknown>) => ({
        id: (n.id as bigint).toString(),
        name: n.name as string,
        slug: n.slug as string,
        cityId: (n.cityId as bigint).toString(),
      })),
    }));
  }

  async findCityById(id: bigint) {
    const city = await this.db.city.findUnique({
      where: { id },
      include: { neighborhoods: { orderBy: { name: 'asc' } } },
    });

    if (!city) return null;

    return {
      id: city.id.toString(),
      name: city.name,
      slug: city.slug,
      neighborhoods: city.neighborhoods.map((n: { id: bigint; name: string; slug: string; cityId: bigint }) => ({
        id: n.id.toString(),
        name: n.name,
        slug: n.slug,
        cityId: n.cityId.toString(),
      })),
    };
  }

  async findNeighborhoodsByCity(cityId: bigint) {
    const neighborhoods = await this.db.neighborhood.findMany({
      where: { cityId },
      orderBy: { name: 'asc' },
    });

    return neighborhoods.map((n: { id: bigint; name: string; slug: string; cityId: bigint }) => ({
      id: n.id.toString(),
      name: n.name,
      slug: n.slug,
      cityId: n.cityId.toString(),
    }));
  }
}