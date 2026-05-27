import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from 'src/infrastructure/database/prisma/prisma.service';
import { AnalysisMethod } from 'src/generated/prisma';

export class CreateAnalysisDto {
  method!: AnalysisMethod;
  summary?: string;
  estimatedPeople?: number;
  estimatedCost?: number;
  estimatedDurationHours?: number;
  confidenceScore?: number;
}

@Injectable()
export class CaseAnalysisService {
  constructor(private readonly prismaService: PrismaService) {}

  private get db() {
    return this.prismaService.client;
  }

  async create(caseId: bigint, dto: CreateAnalysisDto, userId: bigint) {
    const caseRecord = await this.db.case.findUnique({ where: { id: caseId } });
    if (!caseRecord) {
      throw new NotFoundException('Case not found');
    }

    await this.db.caseAnalysis.updateMany({
      where: { caseId, isLatest: true },
      data: { isLatest: false },
    });

    const analysis = await this.db.caseAnalysis.create({
      data: {
        caseId,
        method: dto.method as any,
        summary: dto.summary,
        estimatedPeople: dto.estimatedPeople,
        estimatedCost: dto.estimatedCost?.toString(),
        estimatedDurationHours: dto.estimatedDurationHours?.toString(),
        confidenceScore: dto.confidenceScore?.toString(),
        createdByUserId: userId,
        isLatest: true,
      },
    });

    return {
      id: analysis.id.toString(),
      caseId: analysis.caseId.toString(),
      method: analysis.method,
      summary: analysis.summary,
      estimatedPeople: analysis.estimatedPeople,
      estimatedCost: analysis.estimatedCost?.toString(),
      estimatedDurationHours: analysis.estimatedDurationHours?.toString(),
      confidenceScore: analysis.confidenceScore?.toString(),
      isLatest: analysis.isLatest,
      createdByUserId: analysis.createdByUserId?.toString() ?? null,
      createdAt: analysis.createdAt.toISOString(),
    };
  }

  async findByCaseId(caseId: bigint) {
    const analyses = await this.db.caseAnalysis.findMany({
      where: { caseId },
      orderBy: { createdAt: 'desc' },
    });

    return analyses.map((a: Record<string, unknown>) => ({
      id: (a.id as bigint).toString(),
      caseId: (a.caseId as bigint).toString(),
      method: a.method as string,
      summary: (a.summary as string) ?? null,
      estimatedPeople: a.estimatedPeople as number | null,
      estimatedCost: a.estimatedCost?.toString() ?? null,
      estimatedDurationHours: a.estimatedDurationHours?.toString() ?? null,
      confidenceScore: a.confidenceScore?.toString() ?? null,
      isLatest: a.isLatest as boolean,
      createdByUserId: a.createdByUserId?.toString() ?? null,
      createdAt: (a.createdAt as Date).toISOString(),
    }));
  }

  async getLatest(caseId: bigint) {
    const analysis = await this.db.caseAnalysis.findFirst({
      where: { caseId, isLatest: true },
    });

    if (!analysis) return null;

    return {
      id: analysis.id.toString(),
      caseId: analysis.caseId.toString(),
      method: analysis.method,
      summary: analysis.summary,
      estimatedPeople: analysis.estimatedPeople,
      estimatedCost: analysis.estimatedCost?.toString() ?? null,
      estimatedDurationHours: analysis.estimatedDurationHours?.toString() ?? null,
      confidenceScore: analysis.confidenceScore?.toString() ?? null,
      isLatest: analysis.isLatest,
      createdByUserId: analysis.createdByUserId?.toString() ?? null,
      createdAt: analysis.createdAt.toISOString(),
    };
  }
}