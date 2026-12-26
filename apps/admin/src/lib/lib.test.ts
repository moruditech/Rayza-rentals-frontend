import { describe, expect, it } from 'vitest';
import { daysAgo, longDay, waited } from './dates';
import { localMobile } from './mobile';

const now = new Date('2026-12-25T10:00:00Z');

describe('dates', () => {
  it('writes a preferred day in words', () => {
    expect(longDay('2026-12-19')).toBe('Saturday 19 Dec');
    expect(longDay('next week')).toBe('next week');
  });

  it('counts calendar days in Witbank', () => {
    expect(daysAgo('2026-12-25T01:00:00Z', now)).toBe('today');
    expect(daysAgo('2026-12-24T21:00:00Z', now)).toBe('1 day ago');
    expect(daysAgo('2026-12-23T10:00:00Z', now)).toBe('2 days ago');
  });

  it('counts hours under two days', () => {
    expect(waited('2026-12-25T07:00:00Z', now)).toBe('3 h');
    expect(waited('2026-12-22T10:00:00Z', now)).toBe('3 days');
  });
});

describe('localMobile', () => {
  it('writes a South African number locally', () => {
    expect(localMobile('+27821234567')).toBe('082 123 4567');
    expect(localMobile('+4420123456')).toBe('+4420123456');
  });
});
