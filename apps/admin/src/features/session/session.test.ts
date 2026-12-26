import { describe, expect, it } from 'vitest';
import { idleState, WARNING_SECONDS } from './idle';

describe('idleState', () => {
  const minute = 60_000;

  it('stays active until the last minute', () => {
    expect(idleState(0, 13 * minute, 15)).toEqual({ kind: 'active' });
  });

  it('warns with the seconds left', () => {
    expect(idleState(0, 15 * minute - 30_000, 15)).toEqual({ kind: 'warn', seconds: 30 });
    expect(idleState(0, 15 * minute - WARNING_SECONDS * 1000, 15).kind).toBe('warn');
  });

  it('signs out when the time is up', () => {
    expect(idleState(0, 15 * minute, 15)).toEqual({ kind: 'out' });
  });
});
