import { IsString, IsEmail, IsOptional, IsEnum, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'Ahmad Mohammed' })
  @IsOptional()
  @IsString()
  fullName?: string;

  @ApiPropertyOptional({ example: '+963911111111' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  cityId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  neighborhoodId?: number;
}

export class UpdateUserRoleDto {
  @ApiProperty({ example: 'admin', enum: ['admin', 'user'] })
  @IsEnum(['admin', 'user'])
  role!: 'admin' | 'user';
}

export class SuspendUserDto {
  @ApiProperty({ example: true })
  @IsBoolean()
  isActive!: boolean;
}