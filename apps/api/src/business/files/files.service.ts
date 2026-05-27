import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/infrastructure/database/prisma/prisma.service';
import { RequestUploadUrlDto, LinkFileDto } from './dto/file.dto';

@Injectable()
export class FilesService {
  constructor(private readonly prismaService: PrismaService) {}

  private get db() {
    return this.prismaService.client;
  }

  async requestUploadUrl(dto: RequestUploadUrlDto, userId: bigint) {
    const file = await this.db.file.create({
      data: {
        fileName: dto.fileName,
        fileType: dto.fileType as any,
        mimeType: dto.mimeType,
        uploadedByUserId: userId,
        url: '',
      },
    });

    const uploadUrl = `/api/v1/files/${file.id}/upload`;

    return {
      fileId: file.id.toString(),
      uploadUrl,
      fileType: file.fileType,
      status: 'pending',
    };
  }

  async confirmUpload(fileId: bigint, fileData: { url: string; sizeBytes?: bigint; mimeType?: string }) {
    const file = await this.db.file.findUnique({ where: { id: fileId } });
    if (!file) {
      throw new NotFoundException('File not found');
    }

    const updated = await this.db.file.update({
      where: { id: fileId },
      data: {
        url: fileData.url,
        sizeBytes: fileData.sizeBytes,
        mimeType: fileData.mimeType ?? file.mimeType,
      },
    });

    return {
      id: updated.id.toString(),
      url: updated.url,
      fileName: updated.fileName,
      fileType: updated.fileType,
      mimeType: updated.mimeType,
      sizeBytes: updated.sizeBytes?.toString() ?? null,
      status: 'ready',
    };
  }

  async linkFileToEntity(dto: LinkFileDto, userId: bigint) {
    const fileId = BigInt(dto.fileId);
    const file = await this.db.file.findUnique({ where: { id: fileId } });
    if (!file) {
      throw new NotFoundException('File not found');
    }

    const linkData: Record<string, unknown> = {
      fileId,
      ownerType: dto.ownerType as any,
      isCover: dto.isCover ?? false,
      sortOrder: dto.sortOrder ?? 0,
    };

    if (dto.caseId) linkData.caseId = BigInt(dto.caseId);
    if (dto.initiativeId) linkData.initiativeId = BigInt(dto.initiativeId);
    if (dto.contributionId) linkData.contributionId = BigInt(dto.contributionId);
    if (dto.authorityId) linkData.authorityId = BigInt(dto.authorityId);
    if (dto.userId) linkData.userId = BigInt(dto.userId);

    const link = await this.db.fileLink.create({ data: linkData as any });

    return {
      id: link.id.toString(),
      fileId: link.fileId.toString(),
      ownerType: link.ownerType as string,
      isCover: link.isCover,
      sortOrder: link.sortOrder,
    };
  }

  async getFilesByOwner(ownerType: string, ownerId: bigint) {
    const where: Record<string, unknown> = { ownerType: ownerType as any };

    if (ownerType === 'case') where.caseId = ownerId;
    else if (ownerType === 'initiative') where.initiativeId = ownerId;
    else if (ownerType === 'contribution') where.contributionId = ownerId;
    else if (ownerType === 'authority') where.authorityId = ownerId;
    else if (ownerType === 'user') where.userId = ownerId;

    const links = await this.db.fileLink.findMany({
      where,
      orderBy: { sortOrder: 'asc' },
      include: { file: true },
    });

    return links.map((link: Record<string, unknown>) => ({
      id: (link.id as bigint).toString(),
      fileId: (link.fileId as bigint).toString(),
      ownerType: link.ownerType as string,
      isCover: link.isCover as boolean,
      sortOrder: link.sortOrder as number,
      url: (link.file as Record<string, unknown>)?.url as string,
      fileName: (link.file as Record<string, unknown>)?.fileName as string,
      fileType: (link.file as Record<string, unknown>)?.fileType as string,
      mimeType: ((link.file as Record<string, unknown>)?.mimeType as string) ?? null,
      sizeBytes: (link.file as Record<string, unknown>)?.sizeBytes?.toString?.() ?? null,
    }));
  }

  async deleteFile(fileId: bigint) {
    const file = await this.db.file.findUnique({ where: { id: fileId } });
    if (!file) {
      throw new NotFoundException('File not found');
    }

    await this.db.fileLink.deleteMany({ where: { fileId } });
    await this.db.file.delete({ where: { id: fileId } });
  }
}