import { ApiProperty } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty({ example: '1' })
  id!: string;

  @ApiProperty({ example: 'Ahmad Mohammed' })
  fullName!: string;

  @ApiProperty({ example: 'ahmad@example.com' })
  email!: string;

  @ApiProperty({ example: 'user' })
  role!: string;

  @ApiProperty({ example: '+963911111111', nullable: true })
  phone!: string | null;

  @ApiProperty({ example: '1', nullable: true })
  cityId!: string | null;

  @ApiProperty({ example: '1', nullable: true })
  neighborhoodId!: string | null;

  @ApiProperty({ example: true })
  isActive!: boolean;

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z', nullable: true })
  emailVerifiedAt!: string | null;

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z' })
  createdAt!: string;
}

export class PaginatedUsersResponseDto {
  @ApiProperty({ type: [UserResponseDto] })
  data!: UserResponseDto[];

  @ApiProperty()
  meta!: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}