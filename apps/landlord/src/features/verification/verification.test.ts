import { describe, expect, it } from 'vitest';
import { fileProblem, nextDate } from './model';

describe('verification', () => {
  it('turns a day name into the next such date', () => {
    const friday = new Date(2026, 11, 25);
    expect(nextDate('Saturday', friday)).toBe('2026-12-26');
    expect(nextDate('Monday', friday)).toBe('2026-12-28');
    expect(nextDate('Friday', friday)).toBe('2027-01-01');
  });

  it('accepts photos and PDFs up to 5 MB', () => {
    const file = (type: string, size: number) => ({ type, size }) as File;
    expect(fileProblem(file('application/pdf', 100))).toBeNull();
    expect(fileProblem(file('text/html', 100))).toBe('type');
    expect(fileProblem(file('image/jpeg', 6_000_000))).toBe('size');
  });
});
