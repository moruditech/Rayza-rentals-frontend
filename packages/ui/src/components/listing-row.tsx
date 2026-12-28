import type { Tier } from '@rayza/content';
import { daysAgo, formatRand } from '@rayza/utils';
import type { ReactNode } from 'react';
import { Stamp } from './stamp';

export interface ListingRowProps {
  href: string;
  title: string;
  /** null when the API has no photo address. */
  image: { src: string; alt: string } | null;
  rentCents: number;
  terms: string;
  inclusions: string[];
  tier: Tier;
  confirmedDaysAgo: number | null;
  /** "Coming soon: 1 February 2027". Shown instead of the confirmed date. */
  soon?: string | null;
  /** The save button. Kept outside the link. */
  action?: ReactNode;
}

export function ListingRows({ children }: { children: ReactNode }) {
  return <ul className="rows">{children}</ul>;
}

export function ListingRow({
  href,
  title,
  image,
  rentCents,
  terms,
  inclusions,
  tier,
  confirmedDaysAgo,
  soon,
  action,
}: ListingRowProps) {
  const rent = formatRand(rentCents);
  return (
    <li className="row-l">
      <a className="row-a" href={href}>
        <span className="ph">
          {image ? (
            <img loading="lazy" width="208" height="156" src={image.src} alt={image.alt} />
          ) : (
            <span className="ph-none" />
          )}
        </span>
        <span className="rb">
          <span className="rent-m">
            {rent} <small>per month</small>
          </span>
          <span className="t">{title}</span>
          <span className="d">{terms || 'No special terms'}</span>
          <span className="d">{inclusions.slice(0, 3).join(', ')}</span>
          <span className="meta">
            <Stamp tier={tier} />
            {soon ? (
              <span className="soon">{soon}</span>
            ) : confirmedDaysAgo === null ? null : (
              <span className={confirmedDaysAgo > 10 ? 'late' : undefined}>
                Confirmed {daysAgo(confirmedDaysAgo)}
              </span>
            )}
          </span>
        </span>
        <span className="rr">
          <span className="rent">{rent}</span>
          <span className="per">per month</span>
        </span>
      </a>
      {action}
    </li>
  );
}
