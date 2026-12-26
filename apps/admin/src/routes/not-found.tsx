import { ADMIN_NAV } from '@rayza/content';
import { AppShell } from '../layouts/app-shell';
import { EmptyPanel } from '../lib/empty-panel';

export function Component() {
  return (
    <AppShell title={ADMIN_NAV.overview}>
      <EmptyPanel title={ADMIN_NAV.missing} />
    </AppShell>
  );
}
