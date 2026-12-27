import type { AdminListing } from '@rayza/api-client';
import { ADMIN_LISTINGS, SHARING_LABELS } from '@rayza/content';
import { Icon, Stamp } from '@rayza/ui';
import { formatRand } from '@rayza/utils';
import { STAMPS } from '../../lib/stamps';
import { Decisions } from './decisions';
import { roomTitle, termsText } from './model';

const MIN_PHOTOS = 3;

function Check({ good, title, text }: { good: boolean; title: string; text: string }) {
  return (
    <li>
      <span className={good ? 'ok' : 'no'}>
        <Icon name={good ? 'check' : 'alert'} size={18} />
      </span>
      <span>
        <b>{title}</b>
        <div className="d">{text}</div>
      </span>
    </li>
  );
}

export function Detail({ listing, photoMatch }: { listing: AdminListing; photoMatch: boolean }) {
  const title = roomTitle({ roomType: listing.roomType, areaName: listing.area?.name ?? null });
  const money = (cents: number | null) => (cents === null ? '' : formatRand(cents));
  const facts: [string, string][] = [
    [
      ADMIN_LISTINGS.rent,
      listing.rentCents === null ? '' : ADMIN_LISTINGS.perMonth(money(listing.rentCents)),
    ],
    [ADMIN_LISTINGS.deposit, money(listing.depositCents)],
    [ADMIN_LISTINGS.area, [listing.area?.name, listing.exactAddress].filter(Boolean).join(', ')],
    [ADMIN_LISTINGS.sharing, listing.sharing ? SHARING_LABELS[listing.sharing] : ''],
    [ADMIN_LISTINGS.terms, termsText(listing.terms)],
    [ADMIN_LISTINGS.photos, String(listing.photos.length)],
  ];

  return (
    <div className="pn mdet">
      <div className="ph2">
        <div>
          <h2>{title}</h2>
          <div className="d">{listing.landlordName}</div>
        </div>
        <span className="push">
          <Stamp tier={STAMPS[listing.tier]} />
        </span>
      </div>
      <div className="gal">
        {listing.photos.map((photo, index) =>
          photo.displayUrl ? (
            <a key={photo.id} href={photo.displayUrl} target="_blank" rel="noreferrer">
              <img
                src={photo.thumbUrl ?? photo.displayUrl}
                width={260}
                height={195}
                alt={ADMIN_LISTINGS.photo(index + 1)}
              />
            </a>
          ) : null,
        )}
      </div>
      <dl className="facts2">
        {facts.map(([term, value]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="rules">
        {listing.otherInclusions.length ? (
          <>
            <b>{ADMIN_LISTINGS.otherIncluded}</b>
            <p>{listing.otherInclusions.join(', ')}</p>
          </>
        ) : null}
        <b>{ADMIN_LISTINGS.rules}</b>
        <p>{listing.rules.length ? listing.rules.join('. ') : ADMIN_LISTINGS.noRules}</p>
        {listing.description ? <p className="d">{listing.description}</p> : null}
      </div>
      <h3 className="h3">{ADMIN_LISTINGS.checks}</h3>
      <ul className="cl cks">
        <Check
          good={listing.landlordChecked}
          title={ADMIN_LISTINGS.verified}
          text={listing.landlordChecked ? ADMIN_LISTINGS.verifiedYes : ADMIN_LISTINGS.verifiedNo}
        />
        <Check
          good={!photoMatch}
          title={ADMIN_LISTINGS.photoCheck}
          text={photoMatch ? ADMIN_LISTINGS.photoMatch : ADMIN_LISTINGS.photoClear}
        />
        <Check
          good={listing.photos.length >= MIN_PHOTOS}
          title={ADMIN_LISTINGS.enough}
          text={ADMIN_LISTINGS.uploaded(listing.photos.length)}
        />
      </ul>
      <Decisions listing={listing} />
    </div>
  );
}
