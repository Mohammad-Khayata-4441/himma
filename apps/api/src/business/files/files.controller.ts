import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { FilesService } from './files.service';
import { RequestUploadUrlDto, LinkFileDto } from './dto/file.dto';

@ApiTags('Files')
@Controller('files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Post('upload-url')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Request a pre-signed upload URL' })
  async requestUploadUrl(
    @Request() req: { user: { sub: string } },
    @Body() dto: RequestUploadUrlDto,
  ) {
    return this.filesService.requestUploadUrl(dto, BigInt(req.user.sub));
  }

  @Post(':id/confirm')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Confirm file upload completion' })
  async confirmUpload(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: { url: string; mimeType?: string },
  ) {
    return this.filesService.confirmUpload(BigInt(id), {
      url: dto.url,
      mimeType: dto.mimeType,
    });
  }

  @Post('link')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Link a file to an entity' })
  async linkFile(
    @Request() req: { user: { sub: string } },
    @Body() dto: LinkFileDto,
  ) {
    return this.filesService.linkFileToEntity(dto, BigInt(req.user.sub));
  }

  @Get('owner/:ownerType/:ownerId')
  @ApiOperation({ summary: 'Get files linked to an entity' })
  async getFilesByOwner(
    @Param('ownerType') ownerType: string,
    @Param('ownerId', ParseIntPipe) ownerId: number,
  ) {
    return this.filesService.getFilesByOwner(ownerType, BigInt(ownerId));
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a file' })
  async deleteFile(@Param('id', ParseIntPipe) id: number) {
    await this.filesService.deleteFile(BigInt(id));
    return { success: true };
  }
}