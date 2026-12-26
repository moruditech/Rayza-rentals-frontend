export const TIER_LABELS = {
  visited: 'Visited',
  documents: 'Documents checked',
  unverified: 'Not yet verified',
} as const;
export type Tier = keyof typeof TIER_LABELS;

export const LISTING_STATUS_LABELS = {
  draft: 'Draft',
  pending_review: 'In review',
  active: 'Live',
  flagged: 'Hidden: flagged',
  paused: 'Paused',
  rented: 'Rented',
  expired: 'Expired',
  rejected: 'Rejected',
  suspended: 'Suspended',
} as const;
export type ListingStatus = keyof typeof LISTING_STATUS_LABELS;
