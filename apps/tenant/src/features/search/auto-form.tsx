'use client';

import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';

/** A search form that applies on change. Without JavaScript its button submits it. */
export function AutoForm({ className, children }: { className?: string; children: ReactNode }) {
  const router = useRouter();
  const apply = (form: HTMLFormElement) => {
    const query = new URLSearchParams();
    for (const [name, value] of new FormData(form)) {
      if (typeof value === 'string' && value !== '') query.set(name, value);
    }
    router.push(query.size ? `/?${query.toString()}` : '/', { scroll: false });
  };
  return (
    <form
      action="/"
      method="get"
      className={className}
      onChange={(event) => apply(event.currentTarget)}
      onSubmit={(event) => {
        event.preventDefault();
        apply(event.currentTarget);
      }}
    >
      {children}
    </form>
  );
}
