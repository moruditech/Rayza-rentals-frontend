import type { AdminReport } from '@rayza/api-client';
import { adminApi } from '../../lib/api';
import { hasCode } from '../../lib/problem';

/**
 * Suspends the reported room first, which also closes its reports, then the landlord. A room that
 * cannot be suspended (already hidden or gone) does not stop the landlord being suspended.
 */
export async function suspendFromReport(report: AdminReport, reason: string): Promise<void> {
  if (report.room && !report.room.removed) {
    try {
      await adminApi.actOnReport(report.id, { action: 'suspend', reason });
    } catch (error) {
      if (!hasCode(error, 'CONFLICT', 'NOT_FOUND')) throw error;
    }
  }
  await adminApi.suspendLandlord(report.landlordUserId, reason);
}
