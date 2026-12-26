import { describe, expect, it } from 'vitest';
import { daysAgo, formatRand, initials, plural } from './format';

describe('format', () => {
  it('formats rand from cents', () => {
    expect(formatRand(95000)).toBe('R950');
    expect(formatRand(180000)).toBe('R1 800');
    expect(formatRand(123456700)).toBe('R1 234 567');
  });

  it('pluralises', () => {
    expect(plural(1, 'room')).toBe('1 room');
    expect(plural(0, 'room')).toBe('0 rooms');
  });

  it('describes a number of days', () => {
    expect(daysAgo(0)).toBe('today');
    expect(daysAgo(1)).toBe('yesterday');
    expect(daysAgo(5)).toBe('5 days ago');
  });

  it('takes initials', () => {
    expect(initials('Thandi Mokoena')).toBe('TM');
  });
});
