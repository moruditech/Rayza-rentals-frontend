import { LANDLORD_LINK, SITE_NAV } from '@rayza/content';
import { plural } from '@rayza/utils';
import { Icon } from '../icons/icon';
import { Wordmark } from './wordmark';

export function SiteHeader({
  currentPath,
  savedCount = 0,
  landlordUrl,
}: {
  currentPath?: string;
  savedCount?: number;
  landlordUrl?: string;
}) {
  const current = (href: string) => (href === currentPath ? 'page' : undefined);
  return (
    <header className="top">
      <div className="wrap top-in">
        <Wordmark href="/" label="Rayza Rentals home" />
        <nav className="nav" aria-label="Main">
          {SITE_NAV.map((item) => (
            <a key={item.href} href={item.href} aria-current={current(item.href)}>
              {item.label}
            </a>
          ))}
          {landlordUrl ? <a href={landlordUrl}>{LANDLORD_LINK}</a> : null}
        </nav>
        <a className="saved-l" href="/saved" aria-current={current('/saved')}>
          <Icon name="bookmark" size={18} /> Saved
          {savedCount ? (
            <span className="nb" aria-label={plural(savedCount, 'saved room')}>
              {savedCount}
            </span>
          ) : null}
        </a>
      </div>
    </header>
  );
}
