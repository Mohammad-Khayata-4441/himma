import {
  IsString,
  IsOptional,
  IsEnum,
  IsNumber,
  IsArray,
  ValidateNested,
  IsBoolean,
  MinLength,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CaseType, CasePriority, CaseStatus } from 'src/generated/prisma';

export class CreateCaseDto {
  @ApiProperty({ example: 'Broken sidewalk near school' })
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  title!: string;

  @ApiProperty({ example: 'The sidewalk on Main Street near the school entrance is broken and dangerous.' })
  @IsString()
  @MinLength(10)
  description!: string;

  @ApiProperty({ example: 'road_repair', enum: ['tree_planting', 'cleaning', 'road_repair', 'other'] })
  @IsEnum(CaseType)
  type!: CaseType;

  @ApiPropertyOptional({ example: 'high', enum: ['low', 'medium', 'high', 'urgent'] })
  @IsOptional()
  @IsEnum(CasePriority)
  priority?: CasePriority;

  @ApiProperty({ example: '1' })
  @IsNumber()
  cityId!: number;

  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  @IsNumber()
  neighborhoodId?: number;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @ApiPropertyOptional({ type: [Object], description: 'GeoJSON features for the case location' })
  @IsOptional()
  @IsArray()
  geoFeatures?: CreateGeoFeatureDto[];
}

export class CreateGeoFeatureDto {
  @ApiProperty({ example: 'point', enum: ['point', 'polyline', 'polygon'] })
  @IsEnum(['point', 'polyline', 'polygon'])
  geometryType!: 'point' | 'polyline' | 'polygon';

  @ApiProperty({ example: '{"type":"Point","coordinates":[36.2913,33.5138]}' })
  @IsString()
  geometryJson!: string;

  @ApiPropertyOptional({ example: '33.5138' })
  @IsOptional()
  @IsNumber()
  centerLat?: number;

  @ApiPropertyOptional({ example: '36.2913' })
  @IsOptional()
  @IsNumber()
  centerLng?: number;
}

export class UpdateCaseDto {
  @ApiPropertyOptional({ example: 'Updated title' })
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  title?: string;

  @ApiPropertyOptional({ example: 'Updated description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'medium' })
  @IsOptional()
  @IsEnum(CasePriority)
  priority?: CasePriority;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  neighborhoodId?: number;
}

export class ChangeCaseStatusDto {
  @ApiProperty({ example: 'under_review', enum: ['under_review', 'verified', 'rejected', 'archived', 'in_progress', 'resolved'] })
  @IsEnum(CaseStatus)
  status!: CaseStatus;

  @ApiPropertyOptional({ example: 'Case reviewed and verified' })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiPropertyOptional({ example: 'Duplicate report or spam' })
  @IsOptional()
  @IsString()
  rejectionReason?: string;
}

export class CaseQueryDto {
  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  @IsNumber()
  page?: number = 1;

  @ApiPropertyOptional({ example: '20' })
  @IsOptional()
  @IsNumber()
  limit?: number = 20;

  @ApiPropertyOptional({ example: 'road_repair' })
  @IsOptional()
  @IsEnum(CaseType)
  type?: CaseType;

  @ApiPropertyOptional({ example: 'open' })
  @IsOptional()
  @IsEnum(CaseStatus)
  status?: CaseStatus;

  @ApiPropertyOptional({ example: 'high' })
  @IsOptional()
  @IsEnum(CasePriority)
  priority?: CasePriority;

  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  @IsNumber()
  cityId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  neighborhoodId?: number;

  @ApiPropertyOptional({ example: 'broken' })
  @IsOptional()
  @IsString()
  search?: string;
}