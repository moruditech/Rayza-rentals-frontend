import { ADMIN_NAV } from '@rayza/content';
import { Callout } from '@rayza/ui';
import { useRole } from '../features/session/use-role';
import { ExportData } from '../features/search/export-data';
import { AddLandlord } from '../features/search/add-landlord';
import { LandlordSearch } from '../features/search/landlord-search';
import { LandlordTable } from '../features/search/landlord-table';
import { useLandlordSearch } from '../features/search/use-search';
import { AppShell } from '../layouts/app-shell';
import { problemText } from '../lib/problem';
import { canAddLandlords } from '../lib/roles';

export function Component() {
  const { items, search, changed, edited, removed } = useLandlordSearch();
  const role = useRole();
  return (
    <AppShell title={ADMIN_NAV.landlords}>
      {canAddLandlords(role) ? (
        <div className="add-first">
          <AddLandlord />
        </div>
      ) : null}
      <LandlordSearch initial="" pending={search.isPending} onSearch={(q) => search.mutate(q)} />
      {search.error ? (
        <div className="stack">
          <Callout tone="bad">{problemText(search.error)}</Callout>
        </div>
      ) : null}
      {items && !search.error ? (
        <div className="stack">
          <LandlordTable items={items} onChanged={changed} onEdited={edited} onRemoved={removed} />
        </div>
      ) : null}
      {role === 'super_admin' ? (
        <div className="stack">
          <ExportData />
        </div>
      ) : null}
    </AppShell>
  );
}
