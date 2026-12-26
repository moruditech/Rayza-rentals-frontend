import { ADMIN_SIGN_IN } from '@rayza/content';
import { Wordmark } from '@rayza/ui';
import type { ReactNode } from 'react';

/** The split screen of the sign-in page. */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main id="main" className="auths">
      <div className="auths-l">
        <Wordmark href="/login" suffix="Admin" />
        <div>
          <h1>{ADMIN_SIGN_IN.title}</h1>
          <p className="lede">{ADMIN_SIGN_IN.lede}</p>
        </div>
        <dl className="ben">
          {ADMIN_SIGN_IN.benefits.map(({ term, text }) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="auths-r">
        <div className="auth-f">{children}</div>
      </div>
    </main>
  );
}
