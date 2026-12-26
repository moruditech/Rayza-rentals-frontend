import { LISTING_STATUS_LABELS, type ListingStatus } from '@rayza/content';

export function State({ status }: { status: ListingStatus }) {
  return <span className={`state st-${status}`}>{LISTING_STATUS_LABELS[status]}</span>;
}
