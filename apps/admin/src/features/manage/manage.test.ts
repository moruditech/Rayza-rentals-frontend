import { describe, expect, it } from 'vitest';
import { canSearch } from '../search/query';
import { reasonProblem } from '../review/reason';
import { hasArea, towns } from './towns';

const place = (
  id: string,
  type: 'province' | 'town' | 'area',
  name: string,
  parentId: string | null,
) => ({
  id,
  type,
  name,
  slug: id,
  parentId,
  active: true,
});
const locations = [
  place('p', 'province', 'Mpumalanga', null),
  place('t', 'town', 'Witbank', 'p'),
  place('b', 'area', 'Klarinet', 't'),
  place('a', 'area', 'Ackerville', 't'),
];

describe('towns', () => {
  it('lists each town with its areas in order', () => {
    const [town] = towns(locations);
    expect(town?.title).toBe('Mpumalanga, Witbank');
    expect(town?.areas.map((area) => area.name)).toEqual(['Ackerville', 'Klarinet']);
  });

  it('notices an area that is already there', () => {
    expect(hasArea(locations, 't', ' klarinet ')).toBe(true);
    expect(hasArea(locations, 't', 'Tasbet')).toBe(false);
  });
});

describe('landlord search', () => {
  it('needs a full email, a full number or 3 letters', () => {
    expect(canSearch('Sip')).toBe(true);
    expect(canSearch('Si')).toBe(false);
    expect(canSearch('a@b.co')).toBe(true);
    expect(canSearch('a@b')).toBe(false);
    expect(canSearch('082 123 4567')).toBe(true);
    expect(canSearch('0821')).toBe(false);
  });
});

describe('reasons', () => {
  it('needs at least 3 characters', () => {
    expect(reasonProblem('   ')).not.toBeNull();
    expect(reasonProblem('no')).not.toBeNull();
    expect(reasonProblem('Unreadable')).toBeNull();
  });
});
