import { searchEntries, type SearchState } from './search-params';

/** Carries the other choices through a form. */
export function HiddenFields({ state, except }: { state: SearchState; except: string[] }) {
  return searchEntries({ ...state, cursor: undefined })
    .filter(([name]) => !except.includes(name))
    .map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />);
}
