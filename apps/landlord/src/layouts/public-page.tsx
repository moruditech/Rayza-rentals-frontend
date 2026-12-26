import type { ReactNode } from 'react';
import { useSession } from '../features/session/queries';
import { AppShell } from './app-shell';
import { BareLayout } from './bare-layout';

/** Open to everyone: inside the dashboard when signed in, otherwise a plain page. */
export function PublicPage({ title, children }: { title: string; children: ReactNode }) {
  const { data, isPending } = useSession();
  if (isPending) return null;
  return data ? (
    <AppShell account={data} title={title}>
      {children}
    </AppShell>
  ) : (
    <BareLayout title={title}>{children}</BareLayout>
  );
}
