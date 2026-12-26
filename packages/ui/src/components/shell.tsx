import type { ReactNode } from 'react';
import { initials } from '@rayza/utils';
import { cx } from '../cx';
import { Icon } from '../icons/icon';
import type { IconName } from '../icons/paths';
import { Mark, Wordmark } from './wordmark';

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
  badge?: number;
  /** "hot" is yellow, "bad" is red. */
  badgeTone?: 'hot' | 'bad';
}

export interface NavGroup {
  label?: string;
  items: NavItem[];
}

export interface DashboardShellProps {
  product: 'Landlords' | 'Admin';
  homeHref: string;
  title: string;
  nav: NavGroup[];
  currentHref: string;
  /** "tabs" is the bottom bar (landlord), "chips" the scrolling row (admin). */
  mobileNav: 'tabs' | 'chips';
  sideLinks?: { href: string; label: string; icon?: IconName }[];
  user?: { name: string; detail: string; badge?: string; onSignOut: () => void };
  actions?: ReactNode;
  children: ReactNode;
}

export function DashboardShell({
  product,
  homeHref,
  title,
  nav,
  currentHref,
  mobileNav,
  sideLinks = [],
  user,
  actions,
  children,
}: DashboardShellProps) {
  const items = nav.flatMap((group) => group.items);
  const current = (href: string) => (href === currentHref ? 'page' : undefined);

  const link = ({ href, label, icon, badge, badgeTone }: NavItem) => (
    <a key={href} href={href} aria-current={current(href)}>
      <Icon name={icon} />
      <span>{label}</span>
      {badge ? <b className={cx('nb', badgeTone)}>{badge}</b> : null}
    </a>
  );

  return (
    <div className="app">
      <aside className="side">
        <Wordmark href={homeHref} suffix={product} />
        <nav aria-label="Main">
          {nav.map((group, index) =>
            mobileNav === 'chips' ? (
              <div className="ng" key={index}>
                {group.label ? <span className="ngl">{group.label}</span> : null}
                {group.items.map(link)}
              </div>
            ) : (
              group.items.map(link)
            ),
          )}
        </nav>
        <div className="side-b">
          {sideLinks.map((side) => (
            <a key={side.href} href={side.href}>
              {side.icon ? <Icon name={side.icon} size={18} /> : null} {side.label}
            </a>
          ))}
          {user ? (
            <div className="me">
              <span className="av">{user.badge ?? initials(user.name)}</span>
              <span className="who">
                <b>{user.name}</b>
                <small>{user.detail}</small>
              </span>
              <button type="button" onClick={user.onSignOut} aria-label="Sign out" title="Sign out">
                <Icon name="out" size={18} />
              </button>
            </div>
          ) : null}
        </div>
      </aside>
      <div className="main">
        <header className="tb">
          <a className="word m-only" href={homeHref} aria-label="Overview">
            <Mark />
          </a>
          <h1>{title}</h1>
          {actions ? <div className="bar-r">{actions}</div> : null}
        </header>
        {mobileNav === 'chips' ? (
          <nav className="chipnav" aria-label="Sections">
            {items.map(({ href, label, badge }) => (
              <a key={href} href={href} aria-current={current(href)}>
                {label}
                {badge ? <b>{badge}</b> : null}
              </a>
            ))}
            {user ? (
              <button type="button" onClick={user.onSignOut}>
                Sign out
              </button>
            ) : null}
          </nav>
        ) : null}
        <main id="main" className="cont">
          {children}
        </main>
      </div>
      {mobileNav === 'tabs' ? (
        <nav className="tabs" aria-label="Main">
          {items.map(({ href, label, icon }) => (
            <a key={href} href={href} aria-current={current(href)}>
              <Icon name={icon} size={22} />
              <span>{label}</span>
            </a>
          ))}
        </nav>
      ) : null}
    </div>
  );
}
