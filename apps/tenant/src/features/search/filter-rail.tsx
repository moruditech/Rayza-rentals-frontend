import type { Location, RoomType, SearchPage, Term } from '@rayza/api-client';
import { ROOM_TYPE_LABELS, SEARCH_EXTRAS, TERM_LABELS } from '@rayza/content';
import { AreaPicker } from './area-picker';
import { AutoForm } from './auto-form';
import { FilterLink } from './filter-link';
import { FilterOption } from './filter-option';
import { HiddenFields } from './hidden-fields';
import { RentHistogram } from './rent-histogram';
import { clearHref, searchHref, type SearchState } from './search-params';

export function FilterRail({
  state,
  facets,
  areas,
  hasFilters,
}: {
  state: SearchState;
  facets: SearchPage['facets'];
  areas: Location[];
  hasFilters: boolean;
}) {
  return (
    <aside className="rail" aria-label="Filters">
      <div className="rail-h">
        <h2>Filters</h2>
        {hasFilters ? (
          <FilterLink className="lnk clear-all" href={clearHref(state)}>
            Clear all
          </FilterLink>
        ) : null}
      </div>
      <section className="fs">
        <h3>Rent per month</h3>
        <RentHistogram state={state} bins={facets.rentHistogram} />
        <AutoForm key={`${state.min}-${state.max}`}>
          <HiddenFields state={state} except={['min', 'max']} />
          <div className="rng">
            {(['min', 'max'] as const).map((name) => (
              <div key={name}>
                <label htmlFor={`f-${name}`}>{name === 'min' ? 'From' : 'To'}</label>
                <div className="ig">
                  <span aria-hidden="true">R</span>
                  <input
                    id={`f-${name}`}
                    name={name}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    autoComplete="off"
                    defaultValue={state[name]}
                    placeholder={name === 'min' ? '0' : 'No limit'}
                  />
                </div>
              </div>
            ))}
          </div>
          <noscript>
            <button className="btn sm block apply">Apply rent</button>
          </noscript>
        </AutoForm>
      </section>
      <section className="fs">
        <h3>
          <label htmlFor="ac-side">Area</label>
        </h3>
        <AutoForm>
          <HiddenFields state={state} except={['area']} />
          <AreaPicker
            selected={state.area}
            options={areas.map((area) => ({
              slug: area.slug,
              name: area.name,
              count: facets.areas[area.id] ?? 0,
              href: searchHref(state, { area: area.slug }),
            }))}
          />
          <noscript>
            <button className="btn sm block apply">Apply area</button>
          </noscript>
        </AutoForm>
      </section>
      <section className="fs">
        <h3>Room type</h3>
        {(Object.keys(ROOM_TYPE_LABELS) as RoomType[]).map((type) => (
          <FilterOption
            key={type}
            label={ROOM_TYPE_LABELS[type]}
            selected={state.type === type}
            count={facets.roomTypes[type] ?? 0}
            href={searchHref(state, { type: state.type === type ? undefined : type })}
          />
        ))}
      </section>
      <section className="fs">
        <h3>Landlord accepts</h3>
        {(Object.keys(TERM_LABELS) as Term[]).map((term) => {
          const selected = state.terms.includes(term);
          const terms = selected ? state.terms.filter((t) => t !== term) : [...state.terms, term];
          return (
            <FilterOption
              key={term}
              label={TERM_LABELS[term]}
              selected={selected}
              count={facets.terms[term] ?? 0}
              href={searchHref(state, { terms })}
            />
          );
        })}
      </section>
      <section className="fs">
        <h3>{SEARCH_EXTRAS.included}</h3>
        <FilterOption
          label={SEARCH_EXTRAS.utilities}
          selected={state.utilities}
          count={facets.utilities}
          href={searchHref(state, { utilities: !state.utilities })}
        />
      </section>
      <section className="fs">
        <h3>{SEARCH_EXTRAS.sharing}</h3>
        {(['private', 'shared'] as const).map((kind) => (
          <FilterOption
            key={kind}
            label={SEARCH_EXTRAS[kind]}
            selected={state.sharing === kind}
            count={facets.sharing[kind]}
            href={searchHref(state, { sharing: state.sharing === kind ? undefined : kind })}
          />
        ))}
      </section>
      <section className="fs">
        <h3>
          <label htmlFor="f-by">{SEARCH_EXTRAS.moveIn}</label>
        </h3>
        <AutoForm key={state.by ?? ''}>
          <HiddenFields state={state} except={['by']} />
          <input id="f-by" name="by" type="date" className="fi" defaultValue={state.by} />
          <noscript>
            <button className="btn sm block apply">{SEARCH_EXTRAS.apply}</button>
          </noscript>
        </AutoForm>
      </section>
      <section className="fs">
        <h3>Verification</h3>
        <FilterOption
          label="Visited by our staff"
          selected={state.visited}
          count={facets.visited}
          href={searchHref(state, { visited: !state.visited })}
        />
      </section>
    </aside>
  );
}
