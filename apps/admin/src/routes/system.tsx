import { ADMIN_NAV, ADMIN_SYSTEM } from '@rayza/content';
import { Health } from '../features/oversight/health';
import { useSystemStatus } from '../features/oversight/queries';
import { services } from '../features/oversight/services';
import { AppShell } from '../layouts/app-shell';
import { GridTable } from '../lib/grid-table';
import { Loaded } from '../lib/loaded';

export function Component() {
  const query = useSystemStatus();
  return (
    <AppShell title={ADMIN_NAV.system}>
      <p className="d page-note">{ADMIN_SYSTEM.note}</p>
      <Loaded query={query}>
        {(status) => (
          <div className="pn">
            <GridTable
              columns="200px 140px minmax(0,2fr)"
              heads={ADMIN_SYSTEM.heads}
              rows={services(status).map((service) => ({
                id: service.key,
                cells: [<b>{service.name}</b>, <Health value={service.health} />, service.without],
              }))}
            />
          </div>
        )}
      </Loaded>
    </AppShell>
  );
}
