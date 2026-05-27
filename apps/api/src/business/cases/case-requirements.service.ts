import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/infrastructure/database/prisma/prisma.service';

export class CreateRequirementDto {
  resourceId!: number;
  quantityRequired!: number;
  notes?: string;
}

export class BulkUpdateRequirementsDto {
  requirements!: { resourceId: number; quantityRequired: number; notes?: string }[];
}

@Injectable()
export class CaseRequirementsService {
  constructor(private readonly prismaService: PrismaService) {}

  private get db() {
    return this.prismaService.client;
  }

  async addRequirement(caseId: bigint, dto: CreateRequirementDto) {
    const caseRecord = await this.db.case.findUnique({ where: { id: caseId } });
    if (!caseRecord) {
      throw new NotFoundException('Case not found');
    }

    const resourceId = BigInt(dto.resourceId);
    const resource = await this.db.resource.findUnique({ where: { id: resourceId } });
    if (!resource) {
      throw new NotFoundException('Resource not found');
    }

    const requirement = await this.db.caseRequirement.create({
      data: {
        caseId,
        resourceId,
        quantityRequired: dto.quantityRequired.toString(),
        notes: dto.notes,
      },
      include: { resource: true },
    });

    return this.formatRequirement(requirement as Record<string, unknown>);
  }

  async findByCaseId(caseId: bigint) {
    const requirements = await this.db.caseRequirement.findMany({
      where: { caseId },
      include: { resource: true },
    });

    return requirements.map((r: Record<string, unknown>) => this.formatRequirement(r));
  }

  async bulkUpdate(caseId: bigint, dto: BulkUpdateRequirementsDto) {
    await this.db.caseRequirement.deleteMany({ where: { caseId } });

    for (const req of dto.requirements) {
      const resourceId = BigInt(req.resourceId);
      await this.db.caseRequirement.create({
        data: {
          caseId,
          resourceId,
          quantityRequired: req.quantityRequired.toString(),
          notes: req.notes,
        },
      });
    }

    return this.findByCaseId(caseId);
  }

  async removeRequirement(caseId: bigint, requirementId: bigint) {
    const requirement = await this.db.caseRequirement.findUnique({
      where: { id: requirementId },
    });

    if (!requirement || (requirement as Record<string, unknown>).caseId !== caseId) {
      throw new NotFoundException('Requirement not found');
    }

    await this.db.caseRequirement.delete({ where: { id: requirementId } });
  }

  private formatRequirement(r: Record<string, unknown>) {
    return {
      id: (r.id as bigint).toString(),
      caseId: (r.caseId as bigint).toString(),
      resourceId: (r.resourceId as bigint).toString(),
      quantityRequired: r.quantityRequired?.toString() ?? null,
      notes: (r.notes as string) ?? null,
      createdAt: (r.createdAt as Date).toISOString(),
      resource: r.resource ?? null,
    };
  }
}