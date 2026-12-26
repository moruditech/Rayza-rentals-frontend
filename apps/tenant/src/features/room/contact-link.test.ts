import { describe, expect, it } from 'vitest';
import { phoneText, readContactUrl, retryText } from './contact-link';

describe('contact links', () => {
  it('accepts phone and WhatsApp addresses only', () => {
    expect(readContactUrl('tel:+27820000105')?.kind).toBe('call');
    expect(readContactUrl('https://wa.me/27820000105?text=Hi')?.kind).toBe('whatsapp');
    expect(readContactUrl('javascript:alert(1)')).toBe(null);
    expect(readContactUrl('https://wa.me.example.com/1')).toBe(null);
  });

  it('writes numbers the local way', () => {
    expect(phoneText('tel:+27820000105')).toBe('082 000 0105');
  });

  it('says when to retry', () => {
    expect(retryText(undefined)).toBe('');
    expect(retryText(30)).toBe(' Try again in 1 minute.');
    expect(retryText(700)).toBe(' Try again in 12 minutes.');
  });
});
