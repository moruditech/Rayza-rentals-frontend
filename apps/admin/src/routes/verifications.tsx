import { ADMIN_NAV, ADMIN_VERIFY } from '@rayza/content';
import { useVerifications } from '../features/documents/queries';
import { VerificationTable } from '../features/documents/verification-table';
import { AppShell } from '../layouts/app-shell';
import { EmptyPanel } from '../lib/empty-panel';
import { Loaded } from '../lib/loaded';

export function Component() {
  const query = useVerifications();
  return (
    <AppShell title={ADMIN_NAV.verifications}>
      <Loaded query={query}>
        {({ items }) =>
          items.length ? (
            <VerificationTable items={items} />
          ) : (
            <EmptyPanel title={ADMIN_VERIFY.empty} />
          )
        }
      </Loaded>
    </AppShell>
  );
}
