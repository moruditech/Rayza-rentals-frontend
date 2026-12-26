import type { ReactNode } from 'react';

/** Tenant pages. */
export function EmptyState({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      <p>{children}</p>
      {action}
    </div>
  );
}

/** Inside a dashboard panel. */
export function PanelEmpty({ children }: { children: ReactNode }) {
  return <p className="empty-a">{children}</p>;
}
