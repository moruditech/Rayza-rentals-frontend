import type { ComponentProps } from 'react';
import { cx } from '../cx';

export interface ButtonStyle {
  variant?: 'default' | 'primary' | 'danger';
  size?: 'md' | 'sm' | 'xs';
  block?: boolean;
}

/** Also used to style links as buttons. */
export function buttonClass({ variant = 'default', size = 'md', block }: ButtonStyle = {}) {
  return cx(
    'btn',
    variant === 'primary' && 'pri',
    variant === 'danger' && 'dng',
    size !== 'md' && size,
    block && 'block',
  );
}

export function Button({
  variant,
  size,
  block,
  className,
  type = 'button',
  ...props
}: ComponentProps<'button'> & ButtonStyle) {
  return (
    <button
      type={type}
      className={cx(buttonClass({ variant, size, block }), className)}
      {...props}
    />
  );
}
