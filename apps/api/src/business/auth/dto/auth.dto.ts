import { IsEmail, IsString, IsOptional, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'Ahmad Mohammed' })
  @IsString()
  fullName!: string;

  @ApiProperty({ example: 'ahmad@example.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'StrongP@ss123' })
  @IsString()
  @MinLength(8)
  password!: string;

  @ApiPropertyOptional({ example: '+963911111111' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  cityId?: number;

  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  neighborhoodId?: number;
}

export class LoginDto {
  @ApiProperty({ example: 'ahmad@example.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'StrongP@ss123' })
  @IsString()
  password!: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  rememberMe?: boolean;
}

export class RefreshTokenDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIs...' })
  @IsString()
  refreshToken!: string;
}

export class ChangePasswordDto {
  @ApiProperty({ example: 'OldP@ss123' })
  @IsString()
  currentPassword!: string;

  @ApiProperty({ example: 'NewP@ss456' })
  @IsString()
  @MinLength(8)
  newPassword!: string;
}