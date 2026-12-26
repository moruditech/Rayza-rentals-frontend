import { ADMIN_CONTACT, ADMIN_NAV } from '@rayza/content';
import { ContactTable } from '../features/manage/contact-table';
import { useContactRequests } from '../features/manage/queries';
import { AppShell } from '../layouts/app-shell';
import { EmptyPanel } from '../lib/empty-panel';
import { Loaded } from '../lib/loaded';

export function Component() {
  const query = useContactRequests();
  return (
    <AppShell title={ADMIN_NAV.contact}>
      <Loaded query={query}>
        {({ items }) =>
          items.length ? <ContactTable items={items} /> : <EmptyPanel title={ADMIN_CONTACT.empty} />
        }
      </Loaded>
    </AppShell>
  );
}
