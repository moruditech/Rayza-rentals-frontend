'use client';

import type { ComponentProps, ReactNode, SyntheticEvent } from 'react';
import { cx } from '../cx';
import { Icon } from '../icons/icon';

/** The menu opens towards the left. Near the left edge of the screen it opens towards the right. */
function keepOnScreen(event: SyntheticEvent<HTMLDetailsElement>) {
  const menu = event.currentTarget.querySelector<HTMLElement>('.menu');
  if (!menu) return;
  menu.classList.remove('from-left');
  if (event.currentTarget.open && menu.getBoundingClientRect().left < 8) {
    menu.classList.add('from-left');
  }
}

/** A details element, so it opens without JavaScript. */
export function Menu({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="more" onToggle={keepOnScreen}>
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
