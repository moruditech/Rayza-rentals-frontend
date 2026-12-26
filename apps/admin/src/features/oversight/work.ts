import type {
  AdminListing,
  AdminReport,
  AdminVerification,
  ContactRequest,
} from '@rayza/api-client';
import { ADMIN_OVERVIEW } from '@rayza/content';
import { longDay, waited } from '../../lib/dates';
import { roomTitle } from '../review/model';
import { byDeadline, due } from '../sla/due';
import { reportReason, reportTitle } from '../sla/model';

export interface Work {
  id: string;
  tone: '' | 'bad' | 'info';
  type: string;
  heading: string;
  detail: string;
  href: string;
}

/** Everything waiting, in the order the queues are listed. */
export function workWaiting(
  listings: AdminListing[],
  verifications: AdminVerification[],
  reports: AdminReport[],
  contacts: ContactRequest[],
  now = new Date(),
): Work[] {
  return [
    ...listings.map(
      (listing): Work => ({
        id: listing.id,
        tone: listing.landlordChecked ? '' : 'bad',
        type: ADMIN_OVERVIEW.listing,
        heading: roomTitle({ roomType: listing.roomType, areaName: listing.area?.name ?? null }),
        detail:
          ADMIN_OVERVIEW.listingDetail(listing.landlordName, waited(listing.updatedAt, now)) +
          (listing.landlordChecked ? '' : ADMIN_OVERVIEW.notVerified),
        href: `/listings?id=${encodeURIComponent(listing.id)}`,
      }),
    ),
    ...verifications.map(
      (item): Work => ({
        id: item.id,
        tone: 'info',
        type: item.kind === 'documents' ? ADMIN_OVERVIEW.documents : ADMIN_OVERVIEW.visit,
        heading: item.landlordName,
        detail:
          item.kind === 'documents'
            ? ADMIN_OVERVIEW.filesSent(
                `${item.documents.length} file${item.documents.length === 1 ? '' : 's'}`,
                `${waited(item.createdAt, now)} ago`,
              )
            : item.preferredDay
              ? ADMIN_OVERVIEW.preferred(longDay(item.preferredDay))
              : ADMIN_OVERVIEW.noDay,
        href: '/verifications',
      }),
    ),
    ...byDeadline(reports).map((report): Work => {
      const left = due(report.createdAt, now);
      return {
        id: report.id,
        tone: left.soon ? 'bad' : 'info',
        type: ADMIN_OVERVIEW.report,
        heading: reportReason(report).reason,
        detail:
          left.hours > 0
            ? ADMIN_OVERVIEW.dueIn(reportTitle(report), left.label)
            : ADMIN_OVERVIEW.dueOver(reportTitle(report)),
        href: '/reports',
      };
    }),
    ...contacts.map(
      (contact): Work => ({
        id: contact.id,
        tone: 'info',
        type: ADMIN_OVERVIEW.contactRequest,
        heading: contact.name,
        detail: contact.message,
        href: '/contact-requests',
      }),
    ),
  ];
}
