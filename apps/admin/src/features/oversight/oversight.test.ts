import { describe, expect, it } from 'vitest';
import { itemText } from './audit-words';

describe('audit words', () => {
  it('shortens the item id', () => {
    const entry = { entity: { type: 'contact_request', id: 'abcdef123456' } };
    expect(itemText(entry as Parameters<typeof itemText>[0])).toBe('contact request …123456');
  });
});
