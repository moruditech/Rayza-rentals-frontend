import { formatRand } from '@rayza/utils';

/** Rand with cents only when there are cents. */
export const money = (cents: number) =>
  cents % 100 === 0
    ? formatRand(cents)
    : `${formatRand(Math.floor(cents / 100) * 100)}.${String(cents % 100).padStart(2, '0')}`;
