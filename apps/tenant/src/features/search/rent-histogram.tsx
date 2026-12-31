import { formatRand, plural } from '@rayza/utils';
import { FilterLink } from './filter-link';
import { band, BIN_COUNT, BIN_RAND, searchHref, type SearchState } from './search-params';

export function RentHistogram({ state, bins }: { state: SearchState; bins: number[] }) {
  const most = Math.max(1, ...bins);
  const filtering = state.min !== undefined || state.max !== undefined;
  return (
    <>
      <div className="hist" role="group" aria-label="Rooms by rent. Select a bar to filter.">
        {Array.from({ length: BIN_COUNT }, (_, index) => {
          const { min, max } = band(index);
          const count = bins[index] ?? 0;
          const on =
            filtering && (max ?? Infinity) >= (state.min ?? 0) && min <= (state.max ?? Infinity);
          const selected = state.min === min && state.max === max;
          const to = max === undefined ? 'and above' : `to ${formatRand(max * 100)}`;
          return (
            <FilterLink
              key={min}
              className={on ? 'bar on' : 'bar'}
              href={searchHref(state, selected ? { min: undefined, max: undefined } : { min, max })}
              aria-current={selected ? 'true' : undefined}
              aria-label={`${formatRand(min * 100)} ${to}: ${plural(count, 'room')}`}
            >
              {/* An attribute, not a style: the security policy blocks inline styles. */}
              <svg
                width="100%"
                height={`${Math.round((count / most) * 100)}%`}
                aria-hidden="true"
              />
            </FilterLink>
          );
        })}
      </div>
      <div className="axis">
        <span>R0</span>
        <span>{formatRand((BIN_COUNT - 1) * BIN_RAND * 100)} and above</span>
      </div>
    </>
  );
}
