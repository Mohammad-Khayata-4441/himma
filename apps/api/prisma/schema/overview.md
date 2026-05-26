# Prisma Schema Overview

This directory contains the full database schema for the Himma API. The schema is split across multiple files for readability and feature-based ownership:

- [base.prisma](base.prisma): Prisma generator and datasource configuration
- [enums.prisma](enums.prisma): shared enum types used across the schema
- [locations.prisma](locations.prisma): cities, neighborhoods, and geo features
- [identity.prisma](identity.prisma): users, authorities, and authority memberships
- [resources.prisma](resources.prisma): currencies and reusable resources
- [cases.prisma](cases.prisma): case workflow, analysis, requirements, updates, and verifications
- [initiatives.prisma](initiatives.prisma): initiative planning, participation, authority involvement, and contributions
- [files.prisma](files.prisma): file storage and polymorphic file links

## Schema Design

The schema uses PostgreSQL with Prisma models mapped to snake_case tables and columns. Primary keys are mostly `BigInt` autoincrement IDs, while currency codes use a string primary key. The data model centers on a civic-workflow domain:

- geographic structure: city -> neighborhood -> geo feature
- identity and organization: users, authorities, and memberships
- operational work: cases, analyses, requirements, updates, verifications
- execution layer: initiatives, participants, authority assignments, contributions, and deliveries
- document layer: uploaded files and their links to domain records

## Enums

### Access and organization

- `UserRole`: `admin`, `user`
- `AuthorityType`: `government`, `ngo`, `private`, `community`, `volunteer_group`
- `AuthorityMemberRole`: `admin`, `manager`, `member`

### Geometry and mapping

- `GeometryType`: `point`, `polyline`, `polygon`
- `GeoFeatureStatus`: `pending`, `in_progress`, `completed`, `skipped`

### Case workflow

- `CaseType`: `tree_planting`, `cleaning`, `road_repair`, `other`
- `CaseStatus`: `open`, `under_review`, `verified`, `planned`, `in_progress`, `resolved`, `rejected`, `archived`
- `CasePriority`: `low`, `medium`, `high`, `urgent`
- `AnalysisMethod`: `ai`, `manual`, `hybrid`
- `UpdateType`: `created`, `status_changed`, `note`, `verification`, `rejection`, `initiative_created`, `requirement_updated`, `resolved`, `archived`
- `VerificationStatus`: `pending`, `verified`, `rejected`, `needs_more_info`

### Resources and initiatives

- `ResourceType`: `tool`, `equipment`, `material`
- `ResourceCategoryType`: `consumable`, `reusable`
- `InitiativeStatus`: `planning`, `active`, `completed`, `cancelled`
- `ParticipantStatus`: `joined`, `confirmed`, `attended`, `absent`, `cancelled`
- `ContributionType`: `resource`, `financial`
- `ContributorType`: `user`, `authority`
- `ContributionStatus`: `pledged`, `approved`, `partially_delivered`, `delivered`, `rejected`, `cancelled`

### Files

- `FileOwnerType`: `case`, `initiative`, `contribution`, `authority`, `user`
- `FileType`: `image`, `video`, `pdf`, `document`, `other`

## Location Models

### City

Stores top-level administrative areas.

Fields and relations:

- `id`, `name`, `slug`
- related `users`, `authorities`, `neighborhoods`, and `cases`

Constraints:

- unique `slug`
- table mapped to `cities`

### Neighborhood

Represents a district or neighborhood within a city.

Fields and relations:

- `cityId`, `name`, `slug`
- belongs to one `City`
- related `users`, `authorities`, and `cases`

Constraints:

- unique composite key on `[cityId, slug]`
- index on `cityId`
- table mapped to `neighborhoods`

### GeoFeature

Stores geometry used by cases and initiatives.

Fields:

- `geometryType`
- `geometryJson` as text
- optional `centerLat` and `centerLng`
- `createdAt`

Relations:

- referenced by many `caseGeoFeatures`
- referenced by many `initiativeGeoFeatures`

This is the spatial anchor for the schema. Geometry is stored as JSON text instead of a dedicated geometry column, with optional center coordinates for quick map centering.

### CaseGeoFeature

Join table between `Case` and `GeoFeature` with per-location execution status.

Fields:

- `caseId`, `geoFeatureId`
- `status`
- optional `notes`

Constraints:

- composite primary key on `[caseId, geoFeatureId]`
- indexes on `geoFeatureId`
- table mapped to `case_geo_features`

### InitiativeGeoFeature

Join table between `Initiative` and `GeoFeature` with per-location execution status.

Fields:

- `initiativeId`, `geoFeatureId`
- `status`
- optional `notes`

Constraints:

- composite primary key on `[initiativeId, geoFeatureId]`
- indexes on `geoFeatureId`
- table mapped to `initiative_geo_features`

## Identity and Organization Models

### User

Represents an application account.

Fields:

- profile and contact data: `fullName`, `email`, `passwordHash`, `phone`, `avatarUrl`
- organization scope: optional `cityId`, `neighborhoodId`
- lifecycle flags: `isActive`, `emailVerifiedAt`, timestamps
- `role`

Relations:

- optional `City` and `Neighborhood`
- `authorityMemberships`
- created and reviewed `cases`
- `caseAnalyses`
- created `initiatives`
- `initiativeParticipations`
- contributed `contributions`
- approved `contributions`
- received `contributionDeliveries`
- uploaded `files`
- `caseUpdates`, `caseVerifications`, and `fileLinks`

Constraints:

- unique `email`
- indexes on `cityId` and `neighborhoodId`

### Authority

Represents an organization that can participate in cases and initiatives.

Fields:

- `name`, `type`, `description`
- contact data: `contactEmail`, `contactPhone`, `websiteUrl`, `logoUrl`
- geographic scope: optional `cityId`, `neighborhoodId`
- verification lifecycle: `isVerified`, `verifiedAt`
- timestamps

Relations:

- optional `City` and `Neighborhood`
- `members`
- `cases`
- created `initiatives`
- `initiativeAuthorities`
- `contributionsAsAuthority`
- `fileLinks`
- `caseUpdates`

### AuthorityMember

Join table between `User` and `Authority`.

Fields:

- `authorityId`, `userId`, `memberRole`, `createdAt`

Constraints:

- unique `[authorityId, userId]`
- index on `userId`

## Resource Models

### Currency

ISO-like currency master data.

Fields:

- `code` as the primary key
- `name`, optional `symbol`

Relations:

- used by `initiatives`
- used by `contributions`
- used by `contributionDeliveries`

### Resource

A reusable or consumable item that can be required by a case or contributed to an initiative.

Fields:

- `name`, `type`, `category`, `unit`, `description`
- timestamps

Relations:

- `caseRequirements`
- `contributions`

## Case Workflow Models

### Case

The central operational record in the schema.

Fields:

- content and classification: `title`, `description`, `type`, `status`, `priority`
- ownership and scope: `createdByUserId`, optional `authorityId`, `cityId`, optional `neighborhoodId`
- spatial linkage: `geoFeatures`
- moderation and lifecycle: `reviewedByUserId`, `reviewedAt`, `verifiedAt`, `resolvedAt`, `archivedAt`, `rejectionReason`, `isPublic`
- timestamps

Relations:

- created by `User`
- optionally assigned to `Authority`
- belongs to `City` and optionally `Neighborhood`
- attached `GeoFeature` records through `CaseGeoFeature`
- optionally reviewed by `User`
- `analyses`, `requirements`, `initiatives`, `fileLinks`, `updates`, `verifications`

Constraints:

- indexes on creator, authority, city/neighborhood, reviewer, and `[status, priority]`

### CaseAnalysis

Stores AI/manual/hybrid analysis results for a case.

Fields:

- `caseId`, `method`, `summary`
- estimates: `estimatedPeople`, `estimatedCost`, `estimatedDurationHours`
- `confidenceScore`
- optional `createdByUserId`
- `isLatest`, `createdAt`

Relations:

- belongs to one `Case`
- optionally created by one `User`

Indexes:

- `caseId`
- `createdByUserId`
- `[caseId, isLatest]`

### CaseRequirement

Specifies what resources a case needs.

Fields:

- `caseId`, `resourceId`, `quantityRequired`, optional `notes`, timestamps

Relations:

- belongs to one `Case`
- belongs to one `Resource`

Constraints:

- unique `[caseId, resourceId]`
- index on `resourceId`

### CaseUpdate

Audit-style timeline entry for case changes.

Fields:

- `caseId`, optional `userId`, optional `authorityId`
- `updateType`, optional `content`
- optional status transition fields: `oldStatus`, `newStatus`
- `createdAt`

Relations:

- belongs to one `Case`
- optionally authored by one `User`
- optionally authored by one `Authority`

Indexes:

- `caseId`
- `userId`
- `authorityId`

### CaseVerification

Represents a verification review for a case.

Fields:

- `caseId`, `reviewedByUserId`, `status`, optional `notes`, `createdAt`

Relations:

- belongs to one `Case`
- reviewed by one `User`

Indexes:

- `caseId`
- `reviewedByUserId`

## Initiative and Contribution Models

### Initiative

Represents an execution plan derived from a case.

Fields:

- `caseId`, `title`, optional `description`
- schedule: `scheduledAt`, `startAt`, `endAt`
- logistics: `targetParticipants`, optional `meetingPoint`
- spatial link: `geoFeatures`
- budget: optional `requiredBudget`, optional `currencyCode`
- ownership: `createdByUserId`, optional `createdByAuthorityId`
- timestamps

Relations:

- belongs to one `Case`
- optionally linked to one `GeoFeature`
- optionally uses one `Currency`
- created by one `User`
- optionally created by one `Authority`
- `participants`, `authorities`, `contributions`, `fileLinks`

Indexes:

- `caseId`, `geoFeatureId`, `currencyCode`, `createdByUserId`, `createdByAuthorityId`, `status`

### InitiativeParticipant

Join table for users participating in an initiative.

Fields:

- `initiativeId`, `userId`, `status`, optional `joinedAt`, optional `confirmedAt`, optional `notes`

Constraints:

- unique `[initiativeId, userId]`
- index on `userId`

### InitiativeAuthority

Join table for authorities involved in an initiative.

Fields:

- `initiativeId`, `authorityId`, optional `role`, optional `joinedAt`

Constraints:

- unique `[initiativeId, authorityId]`
- index on `authorityId`

### Contribution

Tracks pledges and fulfillment for an initiative.

Fields:

- `initiativeId`
- contributor identity: `contributorType`, optional `contributorUserId`, optional `contributorAuthorityId`
- contribution kind: `contributionType`
- resource or financial detail: optional `resourceId`, optional `quantity`, optional `amount`, optional `currencyCode`
- workflow: `status`, optional `notes`, optional `approvedByUserId`, optional `approvedAt`, optional `rejectedReason`
- timestamps

Relations:

- belongs to one `Initiative`
- optionally contributed by one `User`
- optionally contributed by one `Authority`
- optionally linked to one `Resource`
- optionally linked to one `Currency`
- optionally approved by one `User`
- `deliveries`, `fileLinks`

Indexes:

- initiative, contributor user, contributor authority, resource, currency, approver, and status

### ContributionDelivery

Records a delivery event for a contribution.

Fields:

- `contributionId`, optional `deliveredQuantity`, optional `deliveredAmount`, optional `currencyCode`
- `deliveredAt`, optional `receivedByUserId`, optional `notes`, `createdAt`

Relations:

- belongs to one `Contribution`
- optionally uses one `Currency`
- optionally received by one `User`

Indexes:

- `contributionId`
- `currencyCode`
- `receivedByUserId`

## File Models

### File

Stored file metadata.

Fields:

- `url`, `fileName`, `fileType`, optional `mimeType`, optional `sizeBytes`, optional `uploadedByUserId`, `createdAt`

Relations:

- optionally uploaded by one `User`
- `links`

### FileLink

Polymorphic link table that attaches a file to a domain entity.

Fields:

- `fileId`
- `ownerType`
- optional foreign keys: `caseId`, `initiativeId`, `contributionId`, `authorityId`, `userId`
- `isCover`, `sortOrder`, `createdAt`

Relations:

- belongs to one `File`
- linked to many `GeoFeature` records through `InitiativeGeoFeature`

Indexes:

- `fileId`
- optional owner foreign keys

This table is the schema's generic attachment system. The `ownerType` field describes the intended target while the nullable foreign keys hold the concrete association.
- `caseId`, `currencyCode`, `createdByUserId`, `createdByAuthorityId`, `status`
## Practical Summary

The schema is organized around one core lifecycle:

1. Users and authorities are scoped to a city and optional neighborhood.
2. Cases capture civic issues with geometry, status, priority, analysis, requirements, updates, and verification.
3. Approved or planned cases can become initiatives with scheduling, budgets, participants, and authority involvement.
4. Contributions and deliveries track how resources or money are pledged and fulfilled.
5. Files can be attached to nearly every major domain record through `FileLink`.

The current design is well normalized and favors explicit relationships, auditability, and workflow traceability.
