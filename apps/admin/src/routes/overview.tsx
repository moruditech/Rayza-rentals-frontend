import { ADMIN_NAV } from '@rayza/content';
import { Overview } from '../features/oversight/overview';
import { AppShell } from '../layouts/app-shell';

export function Component() {
  return (
    <AppShell title={ADMIN_NAV.overview}>
      <Overview />
    </AppShell>
  );
}
