import { faker } from '@faker-js/faker';
import {
  AnalysisMethod,
  AuthorityMemberRole,
  AuthorityType,
  CasePriority,
  CaseStatus,
  CaseType,
  ContributionStatus,
  ContributionType,
  ContributorType,
  GeometryType,
  InitiativeStatus,
  ParticipantStatus,
  PrismaClient,
  ResourceCategoryType,
  ResourceType,
  UpdateType,
  UserRole,
  VerificationStatus,
} from '../src/generated/prisma';
import { createPrismaClientOptions } from '../src/infrastructure/database/prisma/prisma-client-options';

const prisma = new PrismaClient(createPrismaClientOptions());

async function main() {
  await prisma.currency.createMany({
    data: [
      { code: 'USD', name: 'US Dollar', symbol: '$' },
      { code: 'EUR', name: 'Euro', symbol: 'EUR' },
      { code: 'SYP', name: 'Syrian Pound', symbol: 'SYP' },
    ],
    skipDuplicates: true,
  });

  await prisma.resource.createMany({
    data: [
      {
        name: 'Trash bags',
        type: ResourceType.material,
        category: ResourceCategoryType.consumable,
        unit: 'bag',
        description: 'Heavy duty bags for cleanup initiatives.',
      },
      {
        name: 'Shovel',
        type: ResourceType.tool,
        category: ResourceCategoryType.reusable,
        unit: 'piece',
        description: 'Reusable shovel for planting and light construction.',
      },
      {
        name: 'Tree sapling',
        type: ResourceType.material,
        category: ResourceCategoryType.consumable,
        unit: 'sapling',
        description: 'Native tree saplings for greening campaigns.',
      },
      {
        name: 'Asphalt mix',
        type: ResourceType.material,
        category: ResourceCategoryType.consumable,
        unit: 'kg',
        description: 'Road repair fill material.',
      },
    ],
    skipDuplicates: true,
  });

  const city = await prisma.city.upsert({
    where: { slug: 'damascus' },
    update: {},
    create: {
      name: 'Damascus',
      slug: 'damascus',
      neighborhoods: {
        create: [
          { name: 'Midan', slug: 'midan' },
          { name: 'Mazzeh', slug: 'mazzeh' },
        ],
      },
    },
    include: {
      neighborhoods: true,
    },
  });

  const neighborhood =
    city.neighborhoods.find((item) => item.slug === 'midan') ??
    city.neighborhoods[0];

  const adminPasswordHash = '$2b$10$placeholder.hash.change.me.in.production';
  
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@himma.local' },
    update: {},
    create: {
      fullName: 'Platform Admin',
      email: 'admin@himma.local',
      passwordHash: adminPasswordHash,
      role: UserRole.admin,
      phone: '+963911111111',
      cityId: city.id,
      neighborhoodId: neighborhood?.id,
      isActive: true,
    },
  });

  const citizenUser = await prisma.user.upsert({
    where: { email: 'citizen@himma.local' },
    update: {},
    create: {
      fullName: 'Community Reporter',
      email: 'citizen@himma.local',
      passwordHash: adminPasswordHash,
      role: UserRole.user,
      phone: '+963922222222',
      cityId: city.id,
      neighborhoodId: neighborhood?.id,
      isActive: true,
    },
  });

  const authority = await prisma.authority.upsert({
    where: { id: 1n },
    update: {},
    create: {
      name: 'Damascus Municipality',
      type: AuthorityType.government,
      description: 'Municipal coordination authority.',
      contactEmail: 'ops@damascus-municipality.local',
      cityId: city.id,
      neighborhoodId: neighborhood?.id,
      isVerified: true,
      verifiedAt: new Date(),
    },
  });

  await prisma.authorityMember.upsert({
    where: {
      authorityId_userId: {
        authorityId: authority.id,
        userId: adminUser.id,
      },
    },
    update: {},
    create: {
      authorityId: authority.id,
      userId: adminUser.id,
      memberRole: AuthorityMemberRole.admin,
    },
  });

  let caseRecord = await prisma.case.findFirst({
    where: { title: 'Street cleanup around Midan market' },
  });

  if (!caseRecord) {
    const geoFeature = await prisma.geoFeature.create({
      data: {
        geometryType: GeometryType.point,
        geometryJson:
          '{"type":"Point","coordinates":[36.2913,33.5138],"properties":{"label":"Sample case location"}}',
        centerLat: '33.5138000',
        centerLng: '36.2913000',
      },
    });

    caseRecord = await prisma.case.create({
      data: {
        title: 'Street cleanup around Midan market',
        description:
          'Waste accumulation near the market entrance requires a coordinated cleanup effort.',
        type: CaseType.cleaning,
        status: CaseStatus.verified,
        priority: CasePriority.high,
        createdByUserId: citizenUser.id,
        authorityId: authority.id,
        cityId: city.id,
        neighborhoodId: neighborhood?.id,
        reviewedByUserId: adminUser.id,
        reviewedAt: new Date(),
        verifiedAt: new Date(),
        geoFeatures: {
          create: {
            geoFeatureId: geoFeature.id,
            status: 'pending',
          },
        },
        updates: {
          create: {
            userId: adminUser.id,
            updateType: UpdateType.verification,
            content: 'Case verified and forwarded for initiative planning.',
            oldStatus: CaseStatus.under_review,
            newStatus: CaseStatus.verified,
          },
        },
        verifications: {
          create: {
            reviewedByUserId: adminUser.id,
            status: VerificationStatus.verified,
            notes: 'Location and issue confirmed.',
          },
        },
      },
    });
  }

  const trashBag = await prisma.resource.findFirstOrThrow({
    where: { name: 'Trash bags' },
  });

  const existingAnalysis = await prisma.caseAnalysis.findFirst({
    where: { caseId: caseRecord.id, isLatest: true },
  });

  if (!existingAnalysis) {
    await prisma.caseAnalysis.create({
      data: {
        caseId: caseRecord.id,
        method: AnalysisMethod.hybrid,
        summary:
          'Expected to require a volunteer team plus reusable cleanup equipment.',
        estimatedPeople: 20,
        estimatedCost: '150.00',
        estimatedDurationHours: '4.00',
        confidenceScore: '0.89',
        createdByUserId: adminUser.id,
      },
    });
  }

  await prisma.caseRequirement.upsert({
    where: {
      caseId_resourceId: {
        caseId: caseRecord.id,
        resourceId: trashBag.id,
      },
    },
    update: {},
    create: {
      caseId: caseRecord.id,
      resourceId: trashBag.id,
      quantityRequired: '40.00',
      notes: 'Estimate for a medium-size cleanup campaign.',
    },
  });

  let initiative = await prisma.initiative.findFirst({
    where: { title: 'Midan cleanup day' },
  });

  if (!initiative) {
    const caseGeoFeature = await prisma.caseGeoFeature.findFirst({
      where: { caseId: caseRecord.id },
    });

    initiative = await prisma.initiative.create({
      data: {
        caseId: caseRecord.id,
        title: 'Midan cleanup day',
        description:
          'Volunteer-led cleanup initiative coordinated with the municipality.',
        status: InitiativeStatus.active,
        scheduledAt: faker.date.soon({ days: 7 }),
        targetParticipants: 25,
        meetingPoint: 'Main gate of Midan market',
        requiredBudget: '250.00',
        currencyCode: 'USD',
        createdByUserId: adminUser.id,
        createdByAuthorityId: authority.id,
      },
    });

    if (caseGeoFeature) {
      await prisma.initiativeGeoFeature.create({
        data: {
          initiativeId: initiative.id,
          geoFeatureId: caseGeoFeature.geoFeatureId,
          status: 'pending',
        },
      });
    }
  }

  await prisma.initiativeParticipant.upsert({
    where: {
      initiativeId_userId: {
        initiativeId: initiative.id,
        userId: citizenUser.id,
      },
    },
    update: {},
    create: {
      initiativeId: initiative.id,
      userId: citizenUser.id,
      status: ParticipantStatus.confirmed,
      confirmedAt: new Date(),
    },
  });

  await prisma.initiativeAuthority.upsert({
    where: {
      initiativeId_authorityId: {
        initiativeId: initiative.id,
        authorityId: authority.id,
      },
    },
    update: {},
    create: {
      initiativeId: initiative.id,
      authorityId: authority.id,
      role: 'lead',
    },
  });

  const existingContribution = await prisma.contribution.findFirst({
    where: {
      initiativeId: initiative.id,
      contributorAuthorityId: authority.id,
      contributionType: ContributionType.financial,
    },
  });

  if (!existingContribution) {
    await prisma.contribution.create({
      data: {
        initiativeId: initiative.id,
        contributorType: ContributorType.authority,
        contributorAuthorityId: authority.id,
        contributionType: ContributionType.financial,
        amount: '250.00',
        currencyCode: 'USD',
        status: ContributionStatus.approved,
        notes: 'Municipal co-funding for supplies.',
        approvedByUserId: adminUser.id,
        approvedAt: new Date(),
        deliveries: {
          create: {
            deliveredAmount: '250.00',
            currencyCode: 'USD',
            deliveredAt: new Date(),
            receivedByUserId: adminUser.id,
          },
        },
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });