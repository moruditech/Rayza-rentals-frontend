import { describe, expect, it } from 'vitest';
import { activeTags, band, clearHref, parseSearch, searchHref, toApiParams } from './search-params';

describe('search address', () => {
  it('ignores invalid values', () => {
    const state = parseSearch({ min: '-5', max: 'abc', type: 'castle', sort: 'x', terms: 'no' });
    expect(searchHref(state)).toBe('/');
  });

  it('keeps valid values and drops the page on a change', () => {
    const state = parseSearch({ min: '600', terms: 'noPayslipRequired', cursor: 'abc' });
    expect(searchHref(state, { visited: true })).toBe(
      '/?min=600&terms=noPayslipRequired&visited=1',
    );
  });

  it('sends rand to the API as cents', () => {
    const params = toApiParams(parseSearch({ min: '600', max: '899' }), 'area');
    expect(params.minRentCents).toBe(60000);
    expect(params.maxRentCents).toBe(89900);
    expect(params.areaId).toBe('area');
  });

  it('leaves the last histogram bar open', () => {
    expect(band(0)).toEqual({ min: 0, max: 299 });
    expect(band(7)).toEqual({ min: 2100, max: undefined });
  });

  it('labels the active filters', () => {
    const state = parseSearch({ area: 'klarinet', max: '1500', visited: '1' });
    expect(activeTags(state, 'Klarinet').map((tag) => tag.label)).toEqual([
      'Klarinet',
      'Up to R1 500',
      'Visited by our staff',
    ]);
  });

  it('keeps sort and view when clearing', () => {
    expect(clearHref(parseSearch({ type: 'shared_room', view: 'photos' }))).toBe('/?view=photos');
  });
});
