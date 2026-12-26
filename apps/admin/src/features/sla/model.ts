import type { AdminReport } from '@rayza/api-client';
import { ADMIN_REPORTS, REPORT } from '@rayza/content';
import { roomTitle } from '../review/model';

export function reportTitle(report: AdminReport): string {
  return report.room ? roomTitle(report.room) : ADMIN_REPORTS.noRoom;
}

export function reportReason(report: AdminReport): { reason: string; details: string } {
  if (report.kind === 'unavailable') {
    return {
      reason: ADMIN_REPORTS.flagged,
      details: ADMIN_REPORTS.flags(report.flagCount, report.flagThreshold),
    };
  }
  if (report.kind === 'reused_photo') {
    return {
      reason: ADMIN_REPORTS.reused,
      details: report.photoHash ? ADMIN_REPORTS.hash(report.photoHash) : report.details,
    };
  }
  if (report.kind === 'blocklist') {
    return { reason: ADMIN_REPORTS.blocked, details: report.details };
  }
  const label = REPORT.reasons.find((option) => option.value === report.reason)?.label;
  return { reason: label ?? '', details: report.details };
}

/** Which actions make sense for the room behind a report. */
export function reportActions(report: AdminReport) {
  const room = report.room && !report.room.removed ? report.room : null;
  return {
    clear: room !== null && (report.kind === 'unavailable' || room.status === 'flagged'),
    suspend: room !== null && room.status !== 'suspended',
    remove: room !== null && report.kind === 'unavailable',
  };
}
