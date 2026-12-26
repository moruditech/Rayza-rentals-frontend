import { ApiError } from '@rayza/api-client';
import { describe, expect, it } from 'vitest';
import { pathToFollow } from './link-clicks';
import { problemText, refusedFields } from './problem';

const click = {
  button: 0,
  defaultPrevented: false,
  metaKey: false,
  ctrlKey: false,
  shiftKey: false,
  altKey: false,
};
const link = { href: '/terms', target: '', download: false };

describe('link clicks', () => {
  it('follows a plain click inside the site', () => {
    expect(pathToFollow(click, link)).toBe('/terms');
  });
  it('leaves new tabs, other sites and skip links to the browser', () => {
    expect(pathToFollow({ ...click, ctrlKey: true }, link)).toBe(null);
    expect(pathToFollow(click, { ...link, target: '_blank' })).toBe(null);
    expect(pathToFollow(click, { ...link, href: '//evil.example' })).toBe(null);
    expect(pathToFollow(click, { ...link, href: '#main' })).toBe(null);
  });
});

describe('problem wording', () => {
  it('says when to try again', () => {
    const error = new ApiError({ status: 429, code: 'RATE_LIMITED', retryAfterSeconds: 90 });
    expect(problemText(error)).toContain('2 minutes');
  });
  it('gives the request number for a server fault', () => {
    const error = new ApiError({ status: 500, code: 'INTERNAL_ERROR', requestId: 'req-1' });
    expect(problemText(error)).toContain('req-1');
  });
  it('names only our own fields', () => {
    const error = new ApiError({
      status: 400,
      code: 'VALIDATION_FAILED',
      fields: { email: ['server text'], other: ['x'] },
    });
    expect(refusedFields(error, ['email', 'mobile'])).toEqual(['email']);
  });
});
