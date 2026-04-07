import type { ApplicationStatus } from '@/types'

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  evaluating: 'Evaluating',
  shortlisted: 'Shortlisted',
  applied: 'Applied',
  rejected: 'Rejected',
  archived: 'Archived',
}

export const APPLICATION_STATUS_ORDER: ApplicationStatus[] = [
  'evaluating',
  'shortlisted',
  'applied',
  'rejected',
  'archived',
]
