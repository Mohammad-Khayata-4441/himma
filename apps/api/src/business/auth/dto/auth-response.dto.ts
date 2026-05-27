import { ApiProperty } from '@nestjs/swagger';

export class TokenResponseDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIs...' })
  accessToken!: string;

  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIs...' })
  refreshToken!: string;

  @ApiProperty({ example: 900 })
  expiresIn!: number;
}

export class AuthResponseDto {
  @ApiProperty()
  user!: {
    id: string;
    fullName: string;
    email: string;
    role: string;
    phone: string | null;
    cityId: string | null;
    neighborhoodId: string | null;
    emailVerifiedAt: string | null;
  };

  @ApiProperty()
  tokens!: TokenResponseDto;
}