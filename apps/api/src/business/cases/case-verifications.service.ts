import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/infrastructure/database/prisma/prisma.service';
import { VerificationStatus } from 'src/generated/prisma';

export class CreateVerificationDto {
  status!: VerificationStatus;
  notes?: string;
}

@Injectable()
export class CaseVerificationsService {
  constructor(private readonly prismaService: PrismaService) {}

  private get db() {
    return this.prismaService.client;
  }

  async create(caseId: bigint, dto: CreateVerificationDto, userId: bigint) {
    const caseRecord = await this.db.case.findUnique({ where: { id: caseId } });
    if (!caseRecord) {
      throw new NotFoundException('Case not found');
    }

    const verification = await this.db.caseVerification.create({
      data: {
        caseId,
        reviewedByUserId: userId,
        status: dto.status as any,
        notes: dto.notes,
      },
    });

    return {
      id: verification.id.toString(),
      caseId: verification.caseId.toString(),
      reviewedByUserId: verification.reviewedByUserId.toString(),
      status: verification.status,
      notes: verification.notes,
      createdAt: verification.createdAt.toISOString(),
    };
  }

  async findByCaseId(caseId: bigint) {
    const verifications = await this.db.caseVerification.findMany({
      where: { caseId },
      orderBy: { createdAt: 'desc' },
      include: {
        reviewedByUser: { select: { id: true, fullName: true } },
      },
    });

    return verifications.map((v: Record<string, unknown>) => ({
      id: (v.id as bigint).toString(),
      caseId: (v.caseId as bigint).toString(),
      reviewedByUserId: (v.reviewedByUserId as bigint).toString(),
      status: v.status as string,
      notes: (v.notes as string) ?? null,
      createdAt: (v.createdAt as Date).toISOString(),
      reviewedByUser: v.reviewedByUser,
    }));
  }
}