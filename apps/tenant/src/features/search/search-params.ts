import type { Location, RoomType, SearchParams, Term } from '@rayza/api-client';
import { ROOM_TYPE_LABELS, SORT_LABELS, TERM_LABELS } from '@rayza/content';
import { formatRand } from '@rayza/utils';

/** Everything the search page shows comes from the address bar. Read and written only here. */
export interface SearchState {
  area?: string;
  min?: number;
  max?: number;
  type?: RoomType;
  terms: Term[];
  visited: boolean;
  sort: keyof typeof SORT_LABELS;
  view: 'list' | 'photos';
  cursor?: string;
}

export type RawParams = Record<string, string | string[] | undefined>;

export const EMPTY_SEARCH: SearchState = {
  terms: [],
  visited: false,
  sort: 'recent',
  view: 'list',
};

const isKey = <T extends object>(object: T, key: string): key is Extract<keyof T, string> =>
  Object.hasOwn(object, key);

function rand(value: string | undefined): number | undefined {
  return value !== undefined && /^\d{1,7}$/.test(value) ? Number(value) : undefined;
}

/** Anything invalid is ignored. */
export function parseSearch(raw: RawParams): SearchState {
  const one = (name: string) => {
    const value = raw[name];
    return (Array.isArray(value) ? value[0] : value) || undefined;
  };
  const type = one('type');
  const sort = one('sort');
  const terms = (one('terms') ?? '').split(',');
  return {
    area: one('area'),
    min: rand(one('min')),
    max: rand(one('max')),
    type: type && isKey(ROOM_TYPE_LABELS, type) ? type : undefined,
    terms: (Object.keys(TERM_LABELS) as Term[]).filter((term) => terms.includes(term)),
    visited: one('visited') === '1',
    sort: sort && isKey(SORT_LABELS, sort) ? sort : 'recent',
    view: one('view') === 'photos' ? 'photos' : 'list',
    cursor: one('cursor'),
  };
}

/** Name and value pairs, leaving out defaults. */
export function searchEntries(state: SearchState): [string, string][] {
  const entries: [string, string | number | undefined][] = [
    ['area', state.area],
    ['min', state.min],
    ['max', state.max],
    ['type', state.type],
    ['terms', state.terms.join(',')],
    ['visited', state.visited ? '1' : undefined],
    ['sort', state.sort === 'recent' ? undefined : state.sort],
    ['view', state.view === 'list' ? undefined : state.view],
    ['cursor', state.cursor],
  ];
  return entries.flatMap(([name, value]) =>
    value === undefined || value === '' ? [] : [[name, String(value)] as [string, string]],
  );
}

/** A change to filters or sorting starts again from the first page. */
export function searchHref(state: SearchState, change: Partial<SearchState> = {}): string {
  const next = { ...state, cursor: undefined, ...change };
  const query = new URLSearchParams(searchEntries(next)).toString();
  return query ? `/?${query}` : '/';
}

export const clearHref = (state: SearchState) =>
  searchHref({ ...EMPTY_SEARCH, sort: state.sort, view: state.view });

export function toApiParams(state: SearchState, areaId: string | undefined): SearchParams {
  return {
    areaId,
    minRentCents: state.min === undefined ? undefined : state.min * 100,
    maxRentCents: state.max === undefined ? undefined : state.max * 100,
    roomType: state.type,
    terms: state.terms.length ? state.terms : undefined,
    visitedOnly: state.visited || undefined,
    sort: state.sort,
    cursor: state.cursor,
  };
}

export const findArea = (locations: Location[], slug: string | undefined) =>
  locations.find((place) => place.type === 'area' && place.slug === slug);

/** The histogram described in the API specification: 8 bars of R300, the last one open. */
export const BIN_RAND = 300;
export const BIN_COUNT = 8;

export function band(index: number): { min: number; max: number | undefined } {
  return {
    min: index * BIN_RAND,
    max: index === BIN_COUNT - 1 ? undefined : (index + 1) * BIN_RAND - 1,
  };
}

export function activeTags(state: SearchState, areaName: string | undefined) {
  const tags: { key: string; label: string; href: string }[] = [];
  const add = (key: string, label: string, change: Partial<SearchState>) =>
    tags.push({ key, label, href: searchHref(state, change) });
  if (state.area) add('area', areaName ?? state.area, { area: undefined });
  if (state.type) add('type', ROOM_TYPE_LABELS[state.type], { type: undefined });
  const { min, max } = state;
  if (min !== undefined || max !== undefined) {
    const label =
      min !== undefined && max !== undefined
        ? `${formatRand(min * 100)} to ${formatRand(max * 100)}`
        : min !== undefined
          ? `From ${formatRand(min * 100)}`
          : `Up to ${formatRand((max ?? 0) * 100)}`;
    add('rent', label, { min: undefined, max: undefined });
  }
  for (const term of state.terms) {
    add(term, TERM_LABELS[term], { terms: state.terms.filter((t) => t !== term) });
  }
  if (state.visited) add('visited', 'Visited by our staff', { visited: false });
  return tags;
}
