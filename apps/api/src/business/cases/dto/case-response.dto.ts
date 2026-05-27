import { ApiProperty } from '@nestjs/swagger';

export class CaseResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  title!: string;

  @ApiProperty()
  description!: string;

  @ApiProperty()
  type!: string;

  @ApiProperty()
  status!: string;

  @ApiProperty()
  priority!: string;

  @ApiProperty()
  isPublic!: boolean;

  @ApiProperty({ nullable: true })
  rejectionReason!: string | null;

  @ApiProperty()
  createdByUserId!: string;

  @ApiProperty({ nullable: true })
  authorityId!: string | null;

  @ApiProperty()
  cityId!: string;

  @ApiProperty({ nullable: true })
  neighborhoodId!: string | null;

  @ApiProperty({ nullable: true })
  reviewedByUserId!: string | null;

  @ApiProperty({ nullable: true })
  reviewedAt!: string | null;

  @ApiProperty({ nullable: true })
  verifiedAt!: string | null;

  @ApiProperty({ nullable: true })
  resolvedAt!: string | null;

  @ApiProperty({ nullable: true })
  archivedAt!: string | null;

  @ApiProperty()
  createdAt!: string;

  @ApiProperty()
  updatedAt!: string;

  @ApiProperty({ nullable: true })
  city?: { id: string; name: string; slug: string } | null;

  @ApiProperty({ nullable: true })
  neighborhood?: { id: string; name: string; slug: string } | null;

  @ApiProperty({ nullable: true })
  createdByUser?: { id: string; fullName: string; avatarUrl: string | null } | null;

  @ApiProperty({ nullable: true })
  authority?: { id: string; name: string; type: string } | null;

  @ApiProperty({ required: false })
  geoFeatures?: CaseGeoFeatureResponseDto[];

  @ApiProperty({ required: false })
  updates?: CaseUpdateResponseDto[];
}

export class CaseGeoFeatureResponseDto {
  @ApiProperty()
  geoFeatureId!: string;

  @ApiProperty()
  status!: string;

  @ApiProperty({ nullable: true })
  notes!: string | null;

  @ApiProperty()
  geometryType!: string;

  @ApiProperty()
  geometryJson!: string;

  @ApiProperty({ nullable: true })
  centerLat!: string | null;

  @ApiProperty({ nullable: true })
  centerLng!: string | null;
}

export class CaseUpdateResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  caseId!: string;

  @ApiProperty({ nullable: true })
  userId!: string | null;

  @ApiProperty({ nullable: true })
  authorityId!: string | null;

  @ApiProperty()
  updateType!: string;

  @ApiProperty({ nullable: true })
  content!: string | null;

  @ApiProperty({ nullable: true })
  oldStatus!: string | null;

  @ApiProperty({ nullable: true })
  newStatus!: string | null;

  @ApiProperty()
  createdAt!: string;
}

export class PaginatedCasesResponseDto {
  @ApiProperty({ type: [CaseResponseDto] })
  data!: CaseResponseDto[];

  @ApiProperty()
  meta!: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}