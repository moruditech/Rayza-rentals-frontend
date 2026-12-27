import { ADMIN_NAV, TWO_STEP } from '@rayza/content';
import { Callout, DashboardShell, useToast, type NavGroup } from '@rayza/ui';
import type { ReactNode } from 'react';
import { useLocation } from 'react-router';
import { useContactRequests } from '../features/manage/queries';
import { useSystemStatus } from '../features/oversight/queries';
import { notReady } from '../features/oversight/services';
import { useVerifications } from '../features/documents/queries';
import { useListingQueue } from '../features/review/queries';
import { useSession, useSignOut } from '../features/session/queries';
import { useReports } from '../features/sla/queries';
import { problemText } from '../lib/problem';

/** The dashboard frame for staff, with how much is waiting in each queue. */
export function AppShell({ title, children }: { title: string; children: ReactNode }) {
  const { pathname } = useLocation();
  const account = useSession().data;
  const signOut = useSignOut();
  const toast = useToast();
  const listings = useListingQueue().data?.items.length;
  const verifications = useVerifications().data?.items.length;
  const reports = useReports().data?.items.length;
  const contacts = useContactRequests().data?.items.length;
  const system = useSystemStatus().data;

  const nav: NavGroup[] = [
    { items: [{ href: '/', label: ADMIN_NAV.overview, icon: 'grid' }] },
    {
      label: ADMIN_NAV.review,
      items: [
        {
          href: '/listings',
          label: ADMIN_NAV.listings,
          icon: 'list',
          badge: listings,
          badgeTone: 'hot',
        },
        {
          href: '/verifications',
          label: ADMIN_NAV.verifications,
          icon: 'shield',
          badge: verifications,
          badgeTone: 'hot',
        },
        {
          href: '/reports',
          label: ADMIN_NAV.reports,
          icon: 'flag',
          badge: reports,
          badgeTone: 'hot',
        },
        {
          href: '/contact-requests',
          label: ADMIN_NAV.contact,
          icon: 'chat',
          badge: contacts,
          badgeTone: 'hot',
        },
      ],
    },
    {
      label: ADMIN_NAV.manage,
      items: [
        { href: '/landlords', label: ADMIN_NAV.landlords, icon: 'user' },
        { href: '/locations', label: ADMIN_NAV.locations, icon: 'home' },
        { href: '/blocklist', label: ADMIN_NAV.blocklist, icon: 'lock' },
      ],
    },
    {
      label: ADMIN_NAV.oversight,
      items: [
        { href: '/audit-log', label: ADMIN_NAV.audit, icon: 'file' },
        {
          href: '/system',
          label: ADMIN_NAV.system,
          icon: 'sliders',
          badge: system ? notReady(system) : undefined,
          badgeTone: 'bad',
        },
        { href: '/security', label: TWO_STEP.security, icon: 'lock' },
      ],
    },
  ];

  return (
    <DashboardShell
      product="Admin"
      homeHref="/"
      title={title}
      currentHref={pathname}
      mobileNav="chips"
      nav={nav}
      user={{
        name: ADMIN_NAV.name,
        detail: account?.email ?? '',
        badge: ADMIN_NAV.badge,
        onSignOut: () =>
          signOut.mutate('asked', { onError: (error) => toast(problemText(error), 'bad') }),
      }}
    >
      {system && system.email !== 'ready' ? (
        <div className="shell-note">
          <Callout tone="bad">
            <b>{ADMIN_NAV.emailOff}</b> {ADMIN_NAV.emailOffRest}
          </Callout>
        </div>
      ) : null}
      {children}
    </DashboardShell>
  );
}
