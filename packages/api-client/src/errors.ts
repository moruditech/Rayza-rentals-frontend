export type ErrorKind =
  | 'validation'
  | 'unauthenticated'
  | 'forbidden'
  | 'not_found'
  | 'conflict'
  | 'rate_limited'
  | 'server';

export interface ApiErrorDetails {
  /** 0 when no response arrived. */
  status: number;
  /** A code from the specification, or NETWORK_ERROR, TIMEOUT or BAD_RESPONSE. */
  code: string;
  fields?: Record<string, string[]>;
  requestId?: string;
  retryAfterSeconds?: number;
}

const KIND_BY_STATUS: Record<number, ErrorKind> = {
  400: 'validation',
  401: 'unauthenticated',
  403: 'forbidden',
  404: 'not_found',
  409: 'conflict',
  413: 'validation',
  422: 'validation',
  429: 'rate_limited',
};

/** Its message is for logs. Screens choose their own wording from kind and code. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields: Record<string, string[]>;
  readonly requestId: string | undefined;
  readonly retryAfterSeconds: number | undefined;

  constructor(details: ApiErrorDetails, message?: string) {
    super(message ?? `${details.status} ${details.code}`);
    this.name = 'ApiError';
    this.status = details.status;
    this.code = details.code;
    this.fields = details.fields ?? {};
    this.requestId = details.requestId;
    this.retryAfterSeconds = details.retryAfterSeconds;
  }

  get kind(): ErrorKind {
    if (this.code === 'BAD_RESPONSE') return 'server';
    return KIND_BY_STATUS[this.status] ?? 'server';
  }
}
