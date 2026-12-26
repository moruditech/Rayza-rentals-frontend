import { ADMIN_NAV } from '@rayza/content';
import { Callout } from '@rayza/ui';
import { LandlordSearch } from '../features/search/landlord-search';
import { LandlordTable } from '../features/search/landlord-table';
import { useLandlordSearch } from '../features/search/use-search';
import { AppShell } from '../layouts/app-shell';
import { problemText } from '../lib/problem';

export function Component() {
  const { items, search, changed } = useLandlordSearch();
  return (
    <AppShell title={ADMIN_NAV.landlords}>
      <LandlordSearch initial="" pending={search.isPending} onSearch={(q) => search.mutate(q)} />
      {search.error ? (
        <div className="stack">
          <Callout tone="bad">{problemText(search.error)}</Callout>
        </div>
      ) : null}
      {items && !search.error ? (
        <div className="stack">
          <LandlordTable items={items} onChanged={changed} />
        </div>
      ) : null}
    </AppShell>
  );
}
