import type { ListingCard } from '@rayza/api-client';
import { describe, expect, it } from 'vitest';
import { similarRooms } from './similar';

const card = (slug: string, area: string, rentCents: number) =>
  ({ slug, rentCents, area: { name: area, townName: 'Witbank' } }) as ListingCard;

describe('similar rooms', () => {
  it('leaves out the room itself and repeats, nearest first', () => {
    const room = card('a', 'One', 1000);
    const others = [room, card('b', 'Two', 1000), card('c', 'One', 5000), card('d', 'Two', 4000)];
    const slugs = similarRooms([...others, card('b', 'Two', 1000)], room).map((c) => c.slug);
    expect(slugs).toEqual(['c', 'b', 'd']);
  });
});
