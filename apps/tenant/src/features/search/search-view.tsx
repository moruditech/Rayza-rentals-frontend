import { ApiError } from '@rayza/api-client';
import { EmptyState, Icon, ListingRow, ListingRows, Masthead } from '@rayza/ui';
import { plural } from '@rayza/utils';
import { redirect } from 'next/navigation';
import { getLocations, searchRooms } from '../../lib/api';
import { RoomSave } from '../saved/room-save';
import { ApiDown } from '../site/api-down';
import { SiteShell } from '../site/site-shell';
import { AreaAlertForm } from './area-alert-form';
import { cardView } from './card-view';
import { FilterLink } from './filter-link';
import { FilterRail } from './filter-rail';
import { ListingTile } from './listing-tile';
import { areaKey, findArea } from './places';
import { activeTags, clearHref, searchHref, toApiParams, type SearchState } from './search-params';
import { SortBar } from './sort-bar';

async function load(state: SearchState) {
  const locations = await getLocations();
  const areas = locations
    .filter((place) => place.type === 'area' && place.active)
    // The filters write this into the address, so it must say which town when two share a name.
    .map((place) => ({ ...place, slug: areaKey(place, locations) }));
  const area = findArea(locations, state.area);
  // An area that does not exist is sent as is, so that it matches nothing.
  const params = toApiParams(state, state.area ? (area?.id ?? state.area) : undefined);
  const [page, all] = await Promise.all([searchRooms(params), searchRooms({})]);
  return { areas, area, page, total: all.total };
}

/** The search page. An area page is the same page with that area chosen and its own heading. */
export async function SearchView({
  state,
  areaPage = false,
}: {
  state: SearchState;
  areaPage?: boolean;
}) {
  let data: Awaited<ReturnType<typeof load>>;
  try {
    data = await load(state);
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    // An old or edited page link: start from the first page.
    if (error.kind === 'validation' && state.cursor) redirect(searchHref(state));
    return (
      <SiteShell currentPath="/">
        <ApiDown error={error} retryHref={searchHref(state, { cursor: state.cursor })} />
      </SiteShell>
    );
  }

  const { areas, area, page, total } = data;
  const tags = activeTags(state, area?.name);
  const rooms = page.items.map((card) => ({ slug: card.slug, view: cardView(card) }));
  const wouldMatch = page.facets.withoutMaxRent;

  return (
    <SiteShell currentPath="/">
      {areaPage && area ? (
        <Masthead roomCount={page.total} titleLines={['Rooms to rent', `in ${area.name}`]} />
      ) : (
        <Masthead roomCount={total} />
      )}
      <div className="wrap shell">
        <input type="checkbox" id="ftog" className="vh ftog-box" />
        <label htmlFor="ftog" className="btn sm ftog">
          <Icon name="sliders" size={18} /> Filters{tags.length ? ` (${tags.length})` : ''}
        </label>
        <FilterRail state={state} facets={page.facets} areas={areas} hasFilters={tags.length > 0} />
        <section className="results" aria-label="Results">
          <div className="rh">
            <h2>
              {plural(page.total, 'room')} in {area?.name ?? 'Witbank'}
            </h2>
            <SortBar state={state} />
          </div>
          {tags.length ? (
            <div className="tags" role="group" aria-label="Active filters">
              {tags.map((tag) => (
                <FilterLink
                  key={tag.key}
                  className="tg"
                  href={tag.href}
                  aria-label={`Remove filter: ${tag.label}`}
                >
                  {tag.label} <Icon name="x" size={14} />
                </FilterLink>
              ))}
            </div>
          ) : null}
          {rooms.length === 0 ? (
            <EmptyState
              title="No rooms match these filters"
              action={
                <FilterLink className="btn pri" href={clearHref(state)}>
                  Clear all filters
                </FilterLink>
              }
            >
              {state.max !== undefined && wouldMatch
                ? `Without a maximum rent, ${plural(wouldMatch, 'room')} would match.`
                : 'Remove a filter to see more rooms.'}
            </EmptyState>
          ) : state.view === 'photos' ? (
            <ul className="tiles">
              {rooms.map((room) => (
                <ListingTile
                  key={room.slug}
                  {...room.view}
                  action={<RoomSave slug={room.slug} title={room.view.title} />}
                />
              ))}
            </ul>
          ) : (
            <ListingRows>
              {rooms.map((room) => (
                <ListingRow
                  key={room.slug}
                  {...room.view}
                  action={<RoomSave slug={room.slug} title={room.view.title} />}
                />
              ))}
            </ListingRows>
          )}
          {page.nextCursor ? (
            <div className="show-more">
              <a className="btn" href={searchHref(state, { cursor: page.nextCursor })}>
                Show more rooms
              </a>
            </div>
          ) : null}
          {area ? (
            <AreaAlertForm
              key={`${area.id}-${state.max}`}
              areaId={area.id}
              areaName={area.name}
              maxRand={state.max}
            />
          ) : null}
        </section>
      </div>
    </SiteShell>
  );
}
