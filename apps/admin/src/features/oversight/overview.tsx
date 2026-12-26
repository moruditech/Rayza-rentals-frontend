import { ADMIN_OVERVIEW } from '@rayza/content';
import { KpiStrip } from '@rayza/ui';
import { Loaded } from '../../lib/loaded';
import { useVerifications } from '../documents/queries';
import { useContactRequests } from '../manage/queries';
import { useListingQueue } from '../review/queries';
import { byDeadline, due } from '../sla/due';
import { useReports } from '../sla/queries';
import { useRecentActivity, useStats, useSystemStatus } from './queries';
import { RecentPanel, SystemPanel } from './side-panels';
import { StatusPanel } from './status-panel';
import { WeekChart } from './week-chart';
import { workWaiting } from './work';
import { WorkPanel } from './work-panel';

export function Overview() {
  const listings = useListingQueue();
  const verifications = useVerifications();
  const reports = useReports();
  const contacts = useContactRequests();
  const stats = useStats();
  const system = useSystemStatus();
  const recent = useRecentActivity();

  // A queue that failed must not read as an empty one, so all four are needed first.
  const queues = {
    data:
      listings.data && verifications.data && reports.data && contacts.data
        ? {
            listings: listings.data.items,
            verifications: verifications.data.items,
            reports: reports.data.items,
            contacts: contacts.data.items,
          }
        : undefined,
    error: listings.error ?? verifications.error ?? reports.error ?? contacts.error,
    refetch: () =>
      Promise.all([listings, verifications, reports, contacts].map((query) => query.refetch())),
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
                ]}
              />
              <WorkPanel
                work={workWaiting(data.listings, data.verifications, data.reports, data.contacts)}
              />
              <Loaded query={stats}>{(value) => <WeekChart daily={value.daily} />}</Loaded>
            </div>
            <div className="ov-r">
              <Loaded query={stats}>{(value) => <StatusPanel listings={value.listings} />}</Loaded>
              <Loaded query={system}>{(value) => <SystemPanel status={value} />}</Loaded>
              <Loaded query={recent}>{(value) => <RecentPanel items={value.items} />}</Loaded>
            </div>
          </div>
        );
      }}
    </Loaded>
  );
}
