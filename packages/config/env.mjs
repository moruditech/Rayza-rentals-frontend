/**
 * Environment variable checks, used by each app's config and by its lib/env.ts.
 * Plain JavaScript so next.config.ts and vite.config.ts can import it directly.
 */

export class EnvError extends Error {
  constructor(message) {
    super(message);
    this.name = 'EnvError';
  }
}

/** A web origin such as https://example.com, with no path, query or login. */
function parseOrigin(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  const isWeb = url.protocol === 'http:' || url.protocol === 'https:';
  const isBare = url.pathname === '/' && !url.search && !url.hash && !url.username;
  return isWeb && isBare ? url.origin : null;
}

const parsers = {
  origin: {
    expected: 'an address such as https://example.com, with no path',
    parse: parseOrigin,
  },
  origins: {
    expected: 'one or more addresses separated by commas',
    parse: (value) => {
      const origins = value.split(',').map((part) => parseOrigin(part.trim()));
      return origins.every(Boolean) ? origins.join(',') : null;
    },
  },
  minutes: {
    expected: 'a whole number of minutes from 2 to 480',
    parse: (value) => (/^\d+$/.test(value) && +value >= 2 && +value <= 480 ? value : null),
  },
  secret: {
    expected: 'at least 16 characters',
    parse: (value) => (value.length >= 16 ? value : null),
  },
};

/**
 * Returns the cleaned values, or throws one EnvError that lists every problem.
 * Messages never include the values, so secrets stay out of logs.
 */
export function parseEnv(app, spec, source) {
  const values = {};
  const problems = [];

  for (const [name, kind] of Object.entries(spec)) {
    const raw = source[name]?.trim();
    if (!raw) {
      problems.push(`${name} is missing`);
      continue;
    }
    const parsed = parsers[kind].parse(raw);
    if (parsed === null) problems.push(`${name} must be ${parsers[kind].expected}`);
    else values[name] = parsed;
  }

  if (problems.length > 0) {
    throw new EnvError(
      [
        `[${app}] Environment variables are not set correctly:`,
        ...problems.map((problem) => `  - ${problem}`),
        `Locally: copy apps/${app}/.env.example to apps/${app}/.env.local and fill it in.`,
        'On a host: set them in the service settings.',
      ].join('\n'),
    );
  }
  return values;
}
