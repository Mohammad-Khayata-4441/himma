import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { NotificationsService } from '../notifications.service';

interface CaseEventPayload {
  caseId: bigint;
  userId: bigint;
  title?: string;
  oldStatus?: string;
  newStatus?: string;
}

interface InitiativeEventPayload {
  initiativeId: bigint;
  userId: bigint;
  title?: string;
  caseId?: bigint;
}

interface ParticipantEventPayload {
  initiativeId: bigint;
  userId: bigint;
  participantId?: bigint;
}

interface ContributionEventPayload {
  contributionId: bigint;
  initiativeId: bigint;
  userId: bigint;
  contributorUserId?: bigint;
  contributorAuthorityId?: bigint;
}

@Injectable()
export class NotificationListeners {
  private readonly logger = new Logger(NotificationListeners.name);

  constructor(private readonly notificationsService: NotificationsService) {}

  @OnEvent('case.created')
  async handleCaseCreated(payload: CaseEventPayload) {
    try {
      await this.notificationsService.create({
        userId: payload.userId,
        type: 'case_created',
        title: 'Case created',
        body: `Your case has been submitted successfully.`,
        entityType: 'case',
        entityId: payload.caseId,
      });
    } catch (error) {
      this.logger.error(`Failed to send case.created notification: ${error}`);
    }
  }

  @OnEvent('case.status_changed')
  async handleCaseStatusChanged(payload: CaseEventPayload) {
    try {
      await this.notificationsService.create({
        userId: payload.userId,
        type: 'case_status_changed',
        title: 'Case status updated',
        body: `Case status changed from ${payload.oldStatus ?? 'unknown'} to ${payload.newStatus ?? 'unknown'}.`,
        entityType: 'case',
        entityId: payload.caseId,
      });
    } catch (error) {
      this.logger.error(`Failed to send case.status_changed notification: ${error}`);
    }
  }

  @OnEvent('case.verified')
  async handleCaseVerified(payload: CaseEventPayload) {
    try {
      await this.notificationsService.create({
        userId: payload.userId,
        type: 'case_verified',
        title: 'Case verified',
        body: `Your case has been verified! You can now create initiatives for it.`,
        entityType: 'case',
        entityId: payload.caseId,
      });
    } catch (error) {
      this.logger.error(`Failed to send case.verified notification: ${error}`);
    }
  }

  @OnEvent('case.rejected')
  async handleCaseRejected(payload: CaseEventPayload) {
    try {
      await this.notificationsService.create({
        userId: payload.userId,
        type: 'case_rejected',
        title: 'Case rejected',
        body: `Your case has been rejected.`,
        entityType: 'case',
        entityId: payload.caseId,
      });
    } catch (error) {
      this.logger.error(`Failed to send case.rejected notification: ${error}`);
    }
  }

  @OnEvent('initiative.created')
  async handleInitiativeCreated(payload: InitiativeEventPayload) {
    try {
      await this.notificationsService.create({
        userId: payload.userId,
        type: 'initiative_created',
        title: 'Initiative created',
        body: `A new initiative "${payload.title ?? ''}" has been created.`,
        entityType: 'initiative',
        entityId: payload.initiativeId,
      });
    } catch (error) {
      this.logger.error(`Failed to send initiative.created notification: ${error}`);
    }
  }

  @OnEvent('initiative.published')
  async handleInitiativePublished(payload: InitiativeEventPayload) {
    try {
      await this.notificationsService.create({
        userId: payload.userId,
        type: 'initiative_published',
        title: 'Initiative published',
        body: `Initiative "${payload.title ?? ''}" is now live and accepting participants.`,
        entityType: 'initiative',
        entityId: payload.initiativeId,
      });
    } catch (error) {
      this.logger.error(`Failed to send initiative.published notification: ${error}`);
    }
  }

  @OnEvent('participant.joined')
  async handleParticipantJoined(payload: ParticipantEventPayload) {
    try {
      await this.notificationsService.create({
        userId: payload.userId,
        type: 'participant_joined',
        title: 'New participant joined',
        body: `A new participant has joined the initiative.`,
        entityType: 'initiative',
        entityId: payload.initiativeId,
      });
    } catch (error) {
      this.logger.error(`Failed to send participant.joined notification: ${error}`);
    }
  }

  @OnEvent('contribution.approved')
  async handleContributionApproved(payload: ContributionEventPayload) {
    try {
      if (payload.contributorUserId) {
        await this.notificationsService.create({
          userId: payload.contributorUserId,
          type: 'contribution_approved',
          title: 'Contribution approved',
          body: `Your contribution has been approved.`,
          entityType: 'contribution',
          entityId: payload.contributionId,
        });
      }
    } catch (error) {
      this.logger.error(`Failed to send contribution.approved notification: ${error}`);
    }
  }

  @OnEvent('contribution.delivered')
  async handleContributionDelivered(payload: ContributionEventPayload) {
    try {
      if (payload.contributorUserId) {
        await this.notificationsService.create({
          userId: payload.contributorUserId,
          type: 'contribution_delivered',
          title: 'Contribution delivered',
          body: `Your contribution has been marked as delivered.`,
          entityType: 'contribution',
          entityId: payload.contributionId,
        });
      }
    } catch (error) {
      this.logger.error(`Failed to send contribution.delivered notification: ${error}`);
    }
  }
}