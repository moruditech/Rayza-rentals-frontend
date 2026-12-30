/* eslint-disable @typescript-eslint/no-non-null-assertion -- fixed test data */
import { describe, expect, it } from 'vitest';
import { areaKey, areaOfRoom, areaPath, findArea } from './places';

const place = (id: string, type: 'town' | 'area', slug: string, parentId: string | null) => ({
  id,
  type,
  slug,
  name: slug,
  parentId,
  active: true,
});
const witbank = [place('1', 'town', 'witbank', null), place('2', 'area', 'central', '1')];
const both = [
  ...witbank,
  place('3', 'town', 'middelburg', null),
  place('4', 'area', 'central', '3'),
];

describe('areas and towns', () => {
  it('leaves the town out of a search address while the name is not shared', () => {
    expect(areaKey(witbank[1]!, witbank)).toBe('central');
    expect(areaKey(both[3]!, both)).toBe('middelburg.central');
  });

  it('finds the right area, and the oldest one for an old address', () => {
    expect(findArea(both, 'middelburg.central')?.id).toBe('4');
    expect(findArea(both, 'central')?.id).toBe('2');
    expect(findArea(both, 'nowhere.central')).toBeUndefined();
  });

  it('puts the town in the area link and matches a room to its own town', () => {
    expect(areaPath(both[3]!, both)).toBe('/areas/middelburg/central');
    expect(areaOfRoom(both, { name: 'central', townName: 'middelburg' })?.id).toBe('4');
  });
});
