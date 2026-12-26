import { ADMIN_NAV, ADMIN_REPORTS } from '@rayza/content';
import { useReports } from '../features/sla/queries';
import { ReportTable } from '../features/sla/report-table';
import { AppShell } from '../layouts/app-shell';
import { EmptyPanel } from '../lib/empty-panel';
import { Loaded } from '../lib/loaded';

export function Component() {
  const query = useReports();
  return (
    <AppShell title={ADMIN_NAV.reports}>
      <Loaded query={query}>
        {({ items }) =>
          items.length ? (
            <>
              <p className="d page-note">{ADMIN_REPORTS.note}</p>
              <ReportTable items={items} />
            </>
          ) : (
            <EmptyPanel title={ADMIN_REPORTS.empty} />
          )
        }
      </Loaded>
    </AppShell>
  );
}
