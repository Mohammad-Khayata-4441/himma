import {
  IsString,
  IsOptional,
  IsEnum,
  IsNumber,
  IsDateString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { InitiativeStatus } from 'src/generated/prisma';

export class CreateInitiativeDto {
  @ApiProperty({ example: '1' })
  @IsNumber()
  caseId!: number;

  @ApiProperty({ example: 'Midan cleanup day' })
  @IsString()
  title!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'planning' })
  @IsOptional()
  @IsEnum(InitiativeStatus)
  status?: InitiativeStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  scheduledAt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  startAt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  endAt?: string;

  @ApiPropertyOptional({ example: 25 })
  @IsOptional()
  @IsNumber()
  targetParticipants?: number;

  @ApiPropertyOptional({ example: 'Main gate of Midan market' })
  @IsOptional()
  @IsString()
  meetingPoint?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  requiredBudget?: number;

  @ApiPropertyOptional({ example: 'USD' })
  @IsOptional()
  @IsString()
  currencyCode?: string;

  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  @IsNumber()
  createdByAuthorityId?: number;
}

export class UpdateInitiativeDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEnum(InitiativeStatus)
  status?: InitiativeStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  scheduledAt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  startAt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  endAt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  targetParticipants?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  meetingPoint?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  requiredBudget?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  currencyCode?: string;
}

export class JoinInitiativeDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

export class InitiativeQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  page?: number = 1;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  limit?: number = 20;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEnum(InitiativeStatus)
  status?: InitiativeStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  cityId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;
}