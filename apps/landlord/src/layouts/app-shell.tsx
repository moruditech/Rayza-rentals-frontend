import type { Account } from '@rayza/api-client';
import { LANDLORD_NAV, ROOMS, TIER_NAMES } from '@rayza/content';
import { buttonClass, DashboardShell, Icon, useToast, type NavGroup } from '@rayza/ui';
import type { ReactNode } from 'react';
import { useLocation } from 'react-router';
import { useRooms } from '../features/listings/queries';
import { useSignOut } from '../features/session/queries';
import { problemText } from '../lib/problem';

function navigation(attention: number, listings: number): NavGroup[] {
  return [
    {
      items: [
        {
          href: '/',
          label: LANDLORD_NAV.overview,
          icon: 'grid',
          badge: attention,
          badgeTone: 'hot',
        },
        { href: '/listings', label: LANDLORD_NAV.listings, icon: 'list', badge: listings },
        { href: '/verification', label: LANDLORD_NAV.verification, icon: 'shield' },
        { href: '/account', label: LANDLORD_NAV.account, icon: 'user' },
      ],
    },
  ];
}

/** The dashboard frame for a signed-in landlord. */
export function AppShell({
  account,
  title,
  editor = false,
  children,
}: {
  account: Account;
  title: string;
  editor?: boolean;
  children: ReactNode;
}) {
  const { pathname } = useLocation();
  const { rooms, attention, tier } = useRooms();
  const signOut = useSignOut();
  const toast = useToast();

  return (
    <DashboardShell
      product="Landlords"
      homeHref="/"
      title={title}
      currentHref={editor ? '/listings' : pathname}
      mobileNav="tabs"
      nav={navigation(attention.length, rooms.length)}
      actions={
        editor ? undefined : (
          <a className={buttonClass({ variant: 'primary', size: 'sm' })} href="/listings/new">
            <Icon name="plus" size={18} /> {ROOMS.newListing}
          </a>
        )
      }
      sideLinks={[
        { href: '/contact-admin', label: LANDLORD_NAV.contact, icon: 'help' },
        { href: '/terms', label: LANDLORD_NAV.terms },
        { href: '/privacy', label: LANDLORD_NAV.privacy },
        { href: '/popia', label: LANDLORD_NAV.popia },
      ]}
      user={{
        name: account.fullName,
        detail: tier ? TIER_NAMES[tier] : '',
        onSignOut: () =>
          signOut.mutate(undefined, { onError: (error) => toast(problemText(error), 'bad') }),
      }}
    >
      {children}
    </DashboardShell>
  );
}
