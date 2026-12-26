import { BENEFITS } from '@rayza/content';
import { Callout, Wordmark } from '@rayza/ui';
import type { ReactNode } from 'react';

/** The split screen of the sign-in pages. */
export function AuthLayout({
  title,
  lede,
  flash,
  benefits = false,
  children,
}: {
  title: string;
  lede: ReactNode;
  flash?: string;
  benefits?: boolean;
  children: ReactNode;
}) {
  return (
    <main id="main" className="auths">
      <div className="auths-l">
        <Wordmark href="/login" suffix="Landlords" />
        <div>
          <h1>{title}</h1>
          <p className="lede">{lede}</p>
        </div>
        {benefits ? (
          <dl className="ben">
            {BENEFITS.map(({ term, text }) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
      <div className="auths-r">
        <div className="auth-f">
          {flash ? <Callout tone="ok">{flash}</Callout> : null}
          {children}
        </div>
      </div>
    </main>
  );
}
