import { ADMIN_NAV } from '@rayza/content';
import { useAdminLocations } from '../features/manage/queries';
import { TownForm } from '../features/manage/town-form';
import { TownPanel } from '../features/manage/town-panel';
import { towns } from '../features/manage/towns';
import { AppShell } from '../layouts/app-shell';
import { Loaded } from '../lib/loaded';

export function Component() {
  const query = useAdminLocations();
  return (
    <AppShell title={ADMIN_NAV.locations}>
      <Loaded query={query}>
        {({ items }) => (
          <div className="stack-list">
            {towns(items).map((town) => (
              <TownPanel key={town.id} town={town} locations={items} />
            ))}
            <TownForm locations={items} />
          </div>
        )}
      </Loaded>
    </AppShell>
  );
}
