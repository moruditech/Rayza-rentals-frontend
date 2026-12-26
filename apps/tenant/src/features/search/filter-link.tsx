import Link from 'next/link';
import type { AnchorHTMLAttributes } from 'react';
import { Pending } from './pending';

/** A normal link without JavaScript. With it, the page updates and keeps its place. */
export function FilterLink({
  href,
  children,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return (
    <Link href={href} scroll={false} prefetch={false} {...rest}>
      {children}
      <Pending />
    </Link>
  );
}
