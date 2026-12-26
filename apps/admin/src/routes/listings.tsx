import { ADMIN_NAV } from '@rayza/content';
import { useSearchParams } from 'react-router';
import { Review } from '../features/review/review';
import { AppShell } from '../layouts/app-shell';

export function Component() {
  const [params, setParams] = useSearchParams();
  return (
    <AppShell title={ADMIN_NAV.listings}>
      <Review selectedId={params.get('id')} onSelect={(id) => setParams({ id })} />
    </AppShell>
  );
}
