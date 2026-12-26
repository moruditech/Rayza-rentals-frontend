import { useId, type ReactNode } from 'react';

export function Panel({
  title,
  count,
  extra,
  children,
}: {
  title: string;
  count?: number;
  extra?: ReactNode;
  children: ReactNode;
}) {
  const headingId = useId();
  return (
    <section className="pn" aria-labelledby={headingId}>
      <div className="ph2">
        <h2 id={headingId}>{title}</h2>
        {count ? <span className="nct">{count}</span> : null}
        {extra}
      </div>
      {children}
    </section>
  );
}
