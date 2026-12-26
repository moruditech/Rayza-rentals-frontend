import { ADMIN_AUDIT, ADMIN_NAV } from '@rayza/content';
import { Button } from '@rayza/ui';
import { AuditTable } from '../features/oversight/audit-table';
import { useAuditLog } from '../features/oversight/queries';
import { AppShell } from '../layouts/app-shell';
import { Loaded } from '../lib/loaded';

export function Component() {
  const query = useAuditLog();
  return (
    <AppShell title={ADMIN_NAV.audit}>
      <p className="d page-note">{ADMIN_AUDIT.note}</p>
      <Loaded query={query}>
        {({ pages }) => (
          <>
            <AuditTable items={pages.flatMap((page) => page.items)} />
            {query.hasNextPage ? (
              <p className="retry">
                <Button
                  disabled={query.isFetchingNextPage}
                  onClick={() => void query.fetchNextPage()}
                >
                  {ADMIN_AUDIT.more}
                </Button>
              </p>
            ) : null}
          </>
        )}
      </Loaded>
    </AppShell>
  );
}
