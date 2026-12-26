import { LANDLORD_NAV } from '@rayza/content';
import { buttonClass, Wordmark } from '@rayza/ui';
import type { ReactNode } from 'react';

/** A top bar and the page, for visitors who are not signed in. */
export function BareLayout({
  title,
  signedIn = false,
  children,
}: {
  title: string;
  signedIn?: boolean;
  children: ReactNode;
}) {
  return (
    <>
      <header className="tb">
        <Wordmark href={signedIn ? '/' : '/login'} suffix="Landlords" />
        <h1 className="bt">{title}</h1>
        {signedIn ? null : (
          <div className="bar-r">
            <a className={buttonClass({ size: 'sm' })} href="/login">
              {LANDLORD_NAV.signIn}
            </a>
          </div>
        )}
      </header>
      <main id="main" className="cont">
        {children}
      </main>
    </>
  );
}
