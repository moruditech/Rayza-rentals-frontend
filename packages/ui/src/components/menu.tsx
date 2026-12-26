import type { ComponentProps, ReactNode } from 'react';
import { cx } from '../cx';
import { Icon } from '../icons/icon';

/** A details element, so it opens without JavaScript. */
export function Menu({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="more">
      <summary className="btn xs" aria-label={label}>
        <Icon name="dots" size={18} />
      </summary>
      <div className="menu">{children}</div>
    </details>
  );
}

export function MenuItem({
  danger,
  className,
  ...props
}: ComponentProps<'button'> & { danger?: boolean }) {
  return <button type="button" className={cx('mi', danger && 'dng', className)} {...props} />;
}
