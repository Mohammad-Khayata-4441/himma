import { CaseStatus } from 'src/generated/prisma';

type StatusTransitionMap = Record<CaseStatus, CaseStatus[]>;

export const CASE_STATUS_TRANSITIONS: StatusTransitionMap = {
  open: ['under_review', 'archived'],
  under_review: ['open', 'verified', 'rejected', 'archived'],
  verified: ['planned', 'archived'],
  planned: ['in_progress', 'archived'],
  in_progress: ['resolved', 'archived'],
  resolved: [],
  rejected: ['open'],
  archived: [],
};

export function canTransitionTo(currentStatus: CaseStatus, targetStatus: CaseStatus): boolean {
  const allowedTransitions = CASE_STATUS_TRANSITIONS[currentStatus];
  return allowedTransitions.includes(targetStatus);
}

export function getValidTransitions(currentStatus: CaseStatus): CaseStatus[] {
  return CASE_STATUS_TRANSITIONS[currentStatus];
}

export const STATUS_LABELS: Record<CaseStatus, string> = {
  open: 'مفتوحة',
  under_review: 'قيد المراجعة',
  verified: 'تم التحقق',
  planned: 'مخططة',
  in_progress: 'قيد التنفيذ',
  resolved: 'تم الحل',
  rejected: 'مرفوضة',
  archived: 'مؤرشفة',
};

export const PRIORITY_LABELS: Record<string, string> = {
  low: 'منخفضة',
  medium: 'متوسطة',
  high: 'عالية',
  urgent: 'عاجل',
};