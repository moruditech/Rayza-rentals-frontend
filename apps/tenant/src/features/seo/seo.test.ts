import { describe, expect, it } from 'vitest';
import { sitemapEntries } from './sitemap-data';
import { jsonLdText } from './structured-data';

describe('search engine data', () => {
  it('lists pages, rooms and only areas with enough rooms', () => {
    const urls = sitemapEntries(
      {
        rooms: [{ slug: 'a-room', updatedAt: '2026-12-01T10:00:00.000Z' }],
        areas: [
          { id: '1', slug: 'klarinet', name: 'Klarinet', rooms: 3 },
          { id: '2', slug: 'ackerville', name: 'Ackerville', rooms: 2 },
        ],
      },
      'https://rayza.example',
    ).map((entry) => entry.url);
    expect(urls).toContain('https://rayza.example/rooms/a-room');
    expect(urls).toContain('https://rayza.example/areas/klarinet');
    expect(urls.join(' ')).not.toContain('ackerville');
  });

  it('cannot be broken out of its script tag', () => {
    expect(jsonLdText({ a: '</script><script>x' })).not.toContain('<');
  });
});
