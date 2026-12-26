import type { ReactNode } from 'react';
import { useSession } from '../features/session/queries';
import { AppShell } from './app-shell';

/** For routes behind RequireSession, so the account is always there. */
export function SignedInPage({
  title,
  editor,
  children,
}: {
  title: string;
  editor?: boolean;
  children: ReactNode;
}) {
  const { data } = useSession();
  if (!data) return null;
  return (
    <AppShell account={data} title={title} editor={editor}>
      {children}
    </AppShell>
  );
}
