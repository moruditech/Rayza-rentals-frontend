import { ADMIN_BLOCKLIST, ADMIN_NAV } from '@rayza/content';
import { BlocklistForm } from '../features/manage/blocklist-form';
import { useBlocklist } from '../features/manage/queries';
import { AppShell } from '../layouts/app-shell';
import { GridTable } from '../lib/grid-table';
import { Loaded } from '../lib/loaded';

export function Component() {
  const query = useBlocklist();
  return (
    <AppShell title={ADMIN_NAV.blocklist}>
      <Loaded query={query}>
        {({ items }) => (
          <div className="pn">
            <GridTable
              columns="160px minmax(0,1fr) minmax(0,2fr)"
              heads={ADMIN_BLOCKLIST.heads}
              rows={items.map((entry) => ({
                id: entry.id,
                cells: [
                  ADMIN_BLOCKLIST.types.find((type) => type.value === entry.type)?.label,
                  <code>{entry.hashPreview}</code>,
                  entry.reason,
                ],
              }))}
            />
            <BlocklistForm />
          </div>
        )}
      </Loaded>
    </AppShell>
  );
}
