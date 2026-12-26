import type { ReactNode } from 'react';

/** Sticky actions on phones. Hidden from 960px. */
export function Dock({ children }: { children: ReactNode }) {
  return <div className="dock">{children}</div>;
}
