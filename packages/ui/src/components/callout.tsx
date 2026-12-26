import type { ReactNode } from 'react';
import { cx } from '../cx';

export function Callout({
  tone = 'warning',
  children,
}: {
  tone?: 'warning' | 'bad' | 'ok' | 'info';
  children: ReactNode;
}) {
  return (
    <div
      className={cx('callout', tone !== 'warning' && tone)}
      role={tone === 'bad' ? 'alert' : 'status'}
    >
      {children}
    </div>
  );
}
