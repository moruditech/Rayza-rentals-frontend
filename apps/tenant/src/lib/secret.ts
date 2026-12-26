import { createHash, timingSafeEqual } from 'node:crypto';

const digest = (value: string) => createHash('sha256').update(value).digest();

/** Compares in constant time, whatever the lengths. */
export const sameSecret = (given: string | null, expected: string) =>
  given !== null && timingSafeEqual(digest(given), digest(expected));
