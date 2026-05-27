import { ApiProperty } from '@nestjs/swagger';

export class ResourceResponseDto {
  @ApiProperty({ example: '1' })
  id!: string;

  @ApiProperty({ example: 'Trash bags' })
  name!: string;

  @ApiProperty({ example: 'material' })
  type!: string;

  @ApiProperty({ example: 'consumable' })
  category!: string;

  @ApiProperty({ example: 'bag' })
  unit!: string;

  @ApiProperty({ example: 'Heavy duty bags for cleanup initiatives.', nullable: true })
  description!: string | null;
}

export class CurrencyResponseDto {
  @ApiProperty({ example: 'USD' })
  code!: string;

  @ApiProperty({ example: 'US Dollar' })
  name!: string;

  @ApiProperty({ example: '$', nullable: true })
  symbol!: string | null;
}