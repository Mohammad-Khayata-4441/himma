import {
  IsString,
  IsOptional,
  IsEnum,
  IsNumber,
  IsDateString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ContributionType, ContributorType, ContributionStatus } from 'src/generated/prisma';

export class CreateContributionDto {
  @ApiProperty({ example: '1' })
  @IsNumber()
  initiativeId!: number;

  @ApiProperty({ enum: ContributorType, example: 'user' })
  @IsEnum(ContributorType)
  contributorType!: ContributorType;

  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  @IsNumber()
  contributorUserId?: number;

  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  @IsNumber()
  contributorAuthorityId?: number;

  @ApiProperty({ enum: ContributionType, example: 'resource' })
  @IsEnum(ContributionType)
  contributionType!: ContributionType;

  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  @IsNumber()
  resourceId?: number;

  @ApiPropertyOptional({ example: '10' })
  @IsOptional()
  @IsNumber()
  quantity?: number;

  @ApiPropertyOptional({ example: '500' })
  @IsOptional()
  @IsNumber()
  amount?: number;

  @ApiPropertyOptional({ example: 'USD' })
  @IsOptional()
  @IsString()
  currencyCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateContributionDto {
  @ApiPropertyOptional({ enum: ContributionStatus })
  @IsOptional()
  @IsEnum(ContributionStatus)
  status?: ContributionStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  quantity?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  amount?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  currencyCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

export class ApproveContributionDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  rejectedReason?: string;
}

export class CreateDeliveryDto {
  @ApiPropertyOptional({ example: '5' })
  @IsOptional()
  @IsNumber()
  deliveredQuantity?: number;

  @ApiPropertyOptional({ example: '500' })
  @IsOptional()
  @IsNumber()
  deliveredAmount?: number;

  @ApiPropertyOptional({ example: 'USD' })
  @IsOptional()
  @IsString()
  currencyCode?: string;

  @ApiProperty({ example: '2026-01-15' })
  @IsDateString()
  deliveredAt!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

export class ContributionQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  page?: number = 1;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  limit?: number = 20;

  @ApiPropertyOptional({ enum: ContributionStatus })
  @IsOptional()
  @IsEnum(ContributionStatus)
  status?: ContributionStatus;

  @ApiPropertyOptional({ enum: ContributionType })
  @IsOptional()
  @IsEnum(ContributionType)
  contributionType?: ContributionType;
}