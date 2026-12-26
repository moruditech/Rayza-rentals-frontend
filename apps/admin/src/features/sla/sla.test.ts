import { describe, expect, it } from 'vitest';
import { byDeadline, due } from './due';

const now = new Date('2026-12-25T10:00:00Z');

describe('the 48 hour limit', () => {
  it('shows what is left', () => {
    expect(due('2026-12-25T09:00:00Z', now)).toEqual({ hours: 47, label: '47 h', soon: false });
  });

  it('highlights from 36 hours down', () => {
    expect(due('2026-12-24T22:00:00Z', now).soon).toBe(true);
  });

  it('marks an overdue report', () => {
    expect(due('2026-12-23T09:00:00Z', now).label).toBe('Overdue');
  });

  it('puts the oldest report first', () => {
    const sorted = byDeadline([{ createdAt: '2026-12-25' }, { createdAt: '2026-12-24' }]);
    expect(sorted.map((item) => item.createdAt)).toEqual(['2026-12-24', '2026-12-25']);
  });
});
