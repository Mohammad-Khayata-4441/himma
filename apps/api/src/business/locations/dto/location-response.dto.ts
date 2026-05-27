import { ApiProperty } from '@nestjs/swagger';

export class CityResponseDto {
  @ApiProperty({ example: '1' })
  id!: string;

  @ApiProperty({ example: 'Damascus' })
  name!: string;

  @ApiProperty({ example: 'damascus' })
  slug!: string;
}

export class NeighborhoodResponseDto {
  @ApiProperty({ example: '1' })
  id!: string;

  @ApiProperty({ example: 'Midan' })
  name!: string;

  @ApiProperty({ example: 'midan' })
  slug!: string;

  @ApiProperty({ example: '1' })
  cityId!: string;
}

export class CityWithNeighborhoodsDto extends CityResponseDto {
  @ApiProperty({ type: [NeighborhoodResponseDto] })
  neighborhoods!: NeighborhoodResponseDto[];
}