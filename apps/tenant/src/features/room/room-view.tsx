import type { ListingCard, PublicListing } from '@rayza/api-client';
import {
  ACTIONS,
  INCLUSION_LABELS,
  ROOM_PAGE,
  SHARING_LABELS,
  SOON,
  TERM_LABELS,
  WAITING,
} from '@rayza/content';
import { Icon, ListingRow, ListingRows, Stamp } from '@rayza/ui';
import { availability, daysAgo, daysSince, dayText, formatRand } from '@rayza/utils';
import { RoomSave } from '../saved/room-save';
import { cardView, roomTitle, toTier } from '../search/card-view';
import { DockActions, PanelActions, RoomActions } from './contact-panel';
import { Gallery } from './gallery';
import { Section } from './section';
import { ViewPing } from './view-ping';
import { WaitingForm } from './waiting-form';

export function RoomView({
  room,
  similar,
  photo,
}: {
  room: PublicListing;
  similar: ListingCard[];
  photo: number;
}) {
  const tier = room.tier === 'visited' ? 'visited' : 'documents';
  const days = room.lastConfirmedAvailableAt ? daysSince(room.lastConfirmedAvailableAt) : null;
  const photos = room.photos.flatMap((p) =>
    p.displayUrl && p.thumbUrl
      ? [{ large: p.displayUrl, small: p.thumbUrl, width: p.width, height: p.height }]
      : [],
  );
  const included = [
    ...room.inclusions.map((item) => INCLUSION_LABELS[item]),
    ...room.otherInclusions,
    ...(room.sharing ? [SHARING_LABELS[room.sharing]] : []),
  ];
  const terms = Object.entries(TERM_LABELS).filter(
    ([term]) => room.terms[term as keyof typeof TERM_LABELS],
  );
  const deposit = room.depositCents === null ? null : formatRand(room.depositCents);

  return (
    <RoomActions key={room.slug} slug={room.slug}>
      {room.taken ? null : <ViewPing slug={room.slug} />}
      <div className="wrap">
        <div className="crumb">
          <a href="/">
            <Icon name="back" size={18} /> All rooms
          </a>
        </div>
        <div className="rm">
          <div>
            <Gallery
              key={room.slug}
              photos={photos}
              initial={photo >= 0 && photo < photos.length ? photo : 0}
            />
            <div className="rt">
              <h1>{roomTitle(room)}</h1>
              <div className="loc">
                <span>
                  {room.landmarks
                    ? `${room.landmarks}, approximate location`
                    : 'Approximate location'}
                </span>
                <Stamp tier={toTier(room.tier)} />
              </div>
            </div>
            {room.taken || room.freeFrom ? (
              <div className="rt-state">
                <p className="soon">
                  {room.freeFrom ? SOON.label(dayText(room.freeFrom)) : WAITING.taken}
                </p>
                <WaitingForm key={room.slug} slug={room.slug} />
              </div>
            ) : null}
            <dl className="facts">
              <div>
                <dt>Rent</dt>
                <dd>
                  {formatRand(room.rentCents)} <small>per month</small>
                </dd>
              </div>
              <div>
                <dt>Deposit</dt>
                <dd>{deposit ?? 'Not stated'}</dd>
              </div>
              <div>
                <dt>Available</dt>
                <dd>
                  {room.taken
                    ? WAITING.taken
                    : room.freeFrom
                      ? dayText(room.freeFrom)
                      : availability(room.availableFrom)}
                </dd>
              </div>
              <div>
                <dt>Confirmed</dt>
                <dd className={days !== null && days > 10 ? 'late' : undefined}>
                  {days === null ? 'Not yet' : daysAgo(days)}
                </dd>
              </div>
            </dl>
            {room.description ? (
              <Section title="About this room">
                <p>{room.description}</p>
                <p className="hint">{ROOM_PAGE.addressHint}</p>
              </Section>
            ) : null}
            <Section title="Included">
              <ul className="inc">
                {included.map((item, index) => (
                  <li key={index}>
                    <Icon name="check" size={18} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Section>
            <Section title="House rules">
              {room.rules.length ? (
                <ul className="plain">
                  {room.rules.map((rule, index) => (
                    <li key={index}>{rule}</li>
                  ))}
                </ul>
              ) : (
                <p className="muted">{ROOM_PAGE.noRules}</p>
              )}
            </Section>
            <Section title="Landlord accepts">
              {terms.length ? (
                <ul className="plain">
                  {terms.map(([term, label]) => (
                    <li key={term}>{label}</li>
                  ))}
                </ul>
              ) : (
                <p className="muted">{ROOM_PAGE.noTerms}</p>
              )}
            </Section>
            <Section title="The landlord">
              <p>
                <b>{room.landlordName}</b>
              </p>
              <p>{ROOM_PAGE.tierNotes[tier]}</p>
            </Section>
            <Section title="Before you pay">
              <p>{ROOM_PAGE.beforeYouPay}</p>
              <p>
                <a href="/safety">Read the safety guide</a>
              </p>
            </Section>
          </div>
          <aside className="panel" aria-label="Contact the landlord">
            <div className="rent">{formatRand(room.rentCents)}</div>
            <span className="per">per month{deposit ? `, deposit ${deposit}` : ''}</span>
            <Stamp tier={toTier(room.tier)} />
            {room.taken ? (
              <p className="soon">{WAITING.taken}</p>
            ) : (
              <>
                <PanelActions comingSoon={room.freeFrom !== null} />
                <noscript>
                  <p className="hint">{ACTIONS.needScript}</p>
                </noscript>
                <p className="note">
                  <b>{ROOM_PAGE.noteStrong}</b>
                  {ROOM_PAGE.noteRest}
                </p>
              </>
            )}
          </aside>
        </div>
        {similar.length ? (
          <div>
            <h2 className="more-h">More rooms to look at</h2>
            <ListingRows>
              {similar.map((card) => {
                const view = cardView(card);
                return (
                  <ListingRow
                    key={card.slug}
                    {...view}
                    action={<RoomSave slug={card.slug} title={view.title} />}
                  />
                );
              })}
            </ListingRows>
          </div>
        ) : null}
      </div>
      {room.taken ? null : <DockActions />}
    </RoomActions>
  );
}
