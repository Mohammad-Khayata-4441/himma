import { IsString, IsOptional, IsEnum, IsNumber, IsBoolean, IsEmail, IsArray, ValidateNested } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AuthorityType } from 'src/generated/prisma';

export class CreateAuthorityDto {
  @ApiProperty({ example: 'Damascus Municipality' })
  @IsString()
  name!: string;

  @ApiProperty({ example: 'government', enum: ['government', 'ngo', 'private', 'community', 'volunteer_group'] })
  @IsEnum(AuthorityType)
  type!: AuthorityType;

  @ApiPropertyOptional({ example: 'Municipal coordination authority' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'ops@damascus-municipality.local' })
  @IsOptional()
  @IsEmail()
  contactEmail?: string;

  @ApiPropertyOptional({ example: '+963911111111' })
  @IsOptional()
  @IsString()
  contactPhone?: string;

  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  @IsNumber()
  cityId?: number;

  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  @IsNumber()
  neighborhoodId?: number;

  @ApiPropertyOptional({ example: 'https://damascus-municipality.local' })
  @IsOptional()
  @IsString()
  websiteUrl?: string;
}

export class UpdateAuthorityDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  contactEmail?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  contactPhone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  cityId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  neighborhoodId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  websiteUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  logoUrl?: string;
}

export class VerifyAuthorityDto {
  @ApiProperty({ example: true })
  @IsBoolean()
  isVerified!: boolean;
}

export class AddAuthorityMemberDto {
  @ApiProperty({ example: '1' })
  @IsNumber()
  userId!: number;

  @ApiProperty({ example: 'member', enum: ['admin', 'manager', 'member'] })
  @IsEnum(['admin', 'manager', 'member'])
  memberRole!: 'admin' | 'manager' | 'member';
}

export class AuthorityQueryDto {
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
  @IsString()
  search?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEnum(AuthorityType)
  type?: AuthorityType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isVerified?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  cityId?: number;
}