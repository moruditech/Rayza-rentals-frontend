import { SORT_LABELS } from '@rayza/content';
import { Icon } from '@rayza/ui';
import { AutoForm } from './auto-form';
import { FilterLink } from './filter-link';
import { HiddenFields } from './hidden-fields';
import { searchHref, type SearchState } from './search-params';

export function SortBar({ state }: { state: SearchState }) {
  return (
    <div className="tools">
      <label className="sortl" htmlFor="sort">
        Sort by
      </label>
      <AutoForm key={state.sort} className="sort-form">
        <HiddenFields state={state} except={['sort']} />
        <select id="sort" name="sort" defaultValue={state.sort}>
          {Object.entries(SORT_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <noscript>
          <button className="btn sm">Sort</button>
        </noscript>
      </AutoForm>
      <div className="seg" role="group" aria-label="View">
        {(['list', 'photos'] as const).map((view) => (
          <FilterLink
            key={view}
            href={searchHref(state, { view, cursor: state.cursor })}
            aria-current={state.view === view ? 'true' : undefined}
          >
            <Icon name={view === 'list' ? 'list' : 'grid'} size={18} />{' '}
            {view === 'list' ? 'List' : 'Photos'}
          </FilterLink>
        ))}
      </div>
    </div>
  );
}
