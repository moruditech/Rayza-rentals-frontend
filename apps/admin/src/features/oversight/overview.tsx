import { ADMIN_OVERVIEW } from '@rayza/content';
import { KpiStrip } from '@rayza/ui';
import { Loaded } from '../../lib/loaded';
import { useVerifications } from '../documents/queries';
import { useContactRequests } from '../manage/queries';
import { useListingQueue } from '../review/queries';
import { useRole } from '../session/use-role';
import { canOpen } from '../../lib/roles';
import { byDeadline, due } from '../sla/due';
import { useReports } from '../sla/queries';
import { useRecentActivity, useStats, useSystemStatus } from './queries';
import { RecentPanel, SystemPanel } from './side-panels';
import { StatusPanel } from './status-panel';
import { WeekChart } from './week-chart';
import { workWaiting } from './work';
import { WorkPanel } from './work-panel';

export function Overview() {
  const role = useRole();
  const canList = canOpen(role, '/listings');
  const canReport = canOpen(role, '/reports');
  const canContact = canOpen(role, '/contact-requests');
  const canAudit = canOpen(role, '/audit-log');
  const listings = useListingQueue(canList);
  const verifications = useVerifications();
  const reports = useReports(canReport);
  const contacts = useContactRequests(canContact);
  const stats = useStats();
  const canSystem = canOpen(role, '/system');
  const system = useSystemStatus(canSystem);
  const recent = useRecentActivity(canAudit);

  // A queue that failed must not read as an empty one, so all four are needed first.
  const queues = {
    // A queue this role cannot open is left empty, and its card is not shown.
    data:
      (!canList || listings.data) &&
      verifications.data &&
      (!canReport || reports.data) &&
      (!canContact || contacts.data)
        ? {
            listings: listings.data?.items ?? [],
            verifications: verifications.data.items,
            reports: reports.data?.items ?? [],
            contacts: contacts.data?.items ?? [],
          }
        : undefined,
    error: listings.error ?? verifications.error ?? reports.error ?? contacts.error,
    refetch: () =>
      Promise.all(
        [
          verifications,
          ...(canList ? [listings] : []),
          ...(canReport ? [reports] : []),
          ...(canContact ? [contacts] : []),
        ].map((query) => query.refetch()),
      ),
  };

  return (
    <Loaded query={queues}>
      {(data) => {
        const next = byDeadline(data.reports)[0];
        return (
          <div className="ov">
            <div className="ov-l">
              <KpiStrip
                items={[
                  {
                    label: ADMIN_OVERVIEW.toReview,
                    value: data.listings.length,
                    note: ADMIN_OVERVIEW.toReviewNote,
                    href: '/listings',
                  },
                  {
                    label: ADMIN_OVERVIEW.verifications,
                    value: data.verifications.length,
                    note: ADMIN_OVERVIEW.verificationsNote,
                    href: '/verifications',
                  },
                  {
                    label: ADMIN_OVERVIEW.reports,
                    value: data.reports.length,
                    note: next
                      ? due(next.createdAt).hours > 0
                        ? ADMIN_OVERVIEW.nextDue(due(next.createdAt).label)
                        : ADMIN_OVERVIEW.nextOverdue
                      : ADMIN_OVERVIEW.noneOpen,
                    href: '/reports',
                  },
                  {
                    label: ADMIN_OVERVIEW.contact,
                    value: data.contacts.length,
                    note: ADMIN_OVERVIEW.contactNote,
                    href: '/contact-requests',
                  },
                ].filter((item) => canOpen(role, item.href))}
              />
              <WorkPanel
                work={workWaiting(data.listings, data.verifications, data.reports, data.contacts)}
              />
              <Loaded query={stats}>{(value) => <WeekChart daily={value.daily} />}</Loaded>
            </div>
            <div className="ov-r">
              <Loaded query={stats}>{(value) => <StatusPanel listings={value.listings} />}</Loaded>
              {canSystem ? (
                <Loaded query={system}>{(value) => <SystemPanel status={value} />}</Loaded>
              ) : null}
              {canAudit ? (
                <Loaded query={recent}>{(value) => <RecentPanel items={value.items} />}</Loaded>
              ) : null}
            </div>
          </div>
        );
      }}
    </Loaded>
  );
}
