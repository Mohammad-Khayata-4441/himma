import { IsString, IsEnum, IsNumber, IsOptional, ValidateIf } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RequestUploadUrlDto {
  @ApiProperty({ example: 'image', enum: ['image', 'video', 'pdf', 'document', 'other'] })
  @IsEnum(['image', 'video', 'pdf', 'document', 'other'])
  fileType!: string;

  @ApiProperty({ example: 'photo.jpg' })
  @IsString()
  fileName!: string;

  @ApiPropertyOptional({ example: 'image/jpeg' })
  @IsOptional()
  @IsString()
  mimeType?: string;
}

export class ConfirmUploadDto {
  @ApiProperty({ example: '1' })
  @IsString()
  fileId!: string;
}

export class LinkFileDto {
  @ApiProperty({ example: '1' })
  @IsString()
  fileId!: string;

  @ApiProperty({ example: 'case', enum: ['case', 'initiative', 'contribution', 'authority', 'user'] })
  @IsEnum(['case', 'initiative', 'contribution', 'authority', 'user'])
  ownerType!: string;

  @ApiPropertyOptional({ example: '1' })
  @ValidateIf((o: LinkFileDto) => o.ownerType === 'case')
  @IsString()
  caseId?: string;

  @ApiPropertyOptional({ example: '1' })
  @ValidateIf((o: LinkFileDto) => o.ownerType === 'initiative')
  @IsString()
  initiativeId?: string;

  @ApiPropertyOptional({ example: '1' })
  @ValidateIf((o: LinkFileDto) => o.ownerType === 'contribution')
  @IsString()
  contributionId?: string;

  @ApiPropertyOptional({ example: '1' })
  @ValidateIf((o: LinkFileDto) => o.ownerType === 'authority')
  @IsString()
  authorityId?: string;

  @ApiPropertyOptional({ example: '1' })
  @ValidateIf((o: LinkFileDto) => o.ownerType === 'user')
  @IsString()
  userId?: string;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  isCover?: boolean;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsNumber()
  sortOrder?: number;
}