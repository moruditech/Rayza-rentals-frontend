import { describe, expect, it } from 'vitest';
import { EnvError, parseEnv } from './env.mjs';

const spec = { API_URL: 'origin', IMAGES: 'origins', SECRET: 'secret' } as const;
const good = {
  API_URL: 'https://api.example.test/',
  IMAGES: 'https://a.example.test, https://b.example.test',
  SECRET: 'x'.repeat(16),
};

describe('parseEnv', () => {
  it('returns cleaned values', () => {
    expect(parseEnv('tenant', spec, good)).toEqual({
      API_URL: 'https://api.example.test',
      IMAGES: 'https://a.example.test,https://b.example.test',
      SECRET: good.SECRET,
    });
  });

  it('lists every missing variable at once', () => {
    expect(() => parseEnv('tenant', spec, {})).toThrow(
      /API_URL is missing[\s\S]*IMAGES is missing[\s\S]*SECRET is missing/,
    );
  });

  it.each(['not a url', 'ftp://example.test', 'https://example.test/api'])(
    'rejects the address %s',
    (API_URL) => {
      expect(() => parseEnv('tenant', spec, { ...good, API_URL })).toThrow(EnvError);
    },
  );

  it('never prints a secret value', () => {
    let message = '';
    try {
      parseEnv('tenant', spec, { ...good, SECRET: 'short-secret' });
    } catch (error) {
      message = String(error);
    }
    expect(message).toContain('SECRET must be');
    expect(message).not.toContain('short-secret');
  });
});
