export type EnvKind = 'origin' | 'origins' | 'secret' | 'minutes';

export class EnvError extends Error {}

export function parseEnv<Name extends string>(
  app: string,
  spec: Record<Name, EnvKind>,
  source: Record<string, string | undefined>,
): Record<Name, string>;
