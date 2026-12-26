import type { z } from 'zod';
import { ApiError } from './errors';
import { errorSchema } from './schemas/common';

export interface ClientOptions {
  /** The API's origin, for example the value of VITE_API_URL. */
  baseUrl: string;
  timeoutMs?: number;
  /** Extra headers on every call. Used by the tenant web server. */
  headers?: Record<string, string>;
  /** Called when the session is missing or has ended, so a dashboard can send the user to sign in. */
  onUnauthenticated?: () => void;
  fetch?: typeof fetch;
  /** Wait between GET retries. Tests set it to 0. */
  retryDelayMs?: number;
}

export interface CallOptions {
  signal?: AbortSignal;
  cache?: RequestCache;
  /** Next.js server caching. Ignored by browsers. */
  next?: { revalidate?: number; tags?: string[] };
}

export interface RequestConfig extends CallOptions {
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  path: string;
  query?: Record<string, string | number | boolean | undefined>;
  json?: unknown;
  form?: FormData;
  timeoutMs?: number;
}

const GET_RETRIES = 2;
const DEFAULT_TIMEOUT_MS = 10_000;
export const UPLOAD_TIMEOUT_MS = 60_000;
const RETRY_STATUSES = new Set([502, 503, 504]);

export interface Http {
  baseUrl: string;
  /** For 204 responses and other calls with nothing to read. */
  send(config: RequestConfig): Promise<void>;
  json<Schema extends z.ZodType>(schema: Schema, config: RequestConfig): Promise<z.infer<Schema>>;
  blob(config: RequestConfig): Promise<Blob>;
}

/** credentials is "include" for the dashboards and "omit" for the tenant site. */
export function createHttp(options: ClientOptions & { credentials: RequestCredentials }): Http {
  const baseUrl = options.baseUrl.replace(/\/+$/, '');

  function url(config: RequestConfig): string {
    const query = new URLSearchParams();
    for (const [name, value] of Object.entries(config.query ?? {})) {
      if (value !== undefined && value !== '') query.set(name, String(value));
    }
    const suffix = query.size > 0 ? `?${query.toString()}` : '';
    return `${baseUrl}${config.path}${suffix}`;
  }

  async function once(config: RequestConfig): Promise<Response> {
    const headers: Record<string, string> = { ...options.headers };
    // The API refuses state-changing dashboard calls without this header.
    const guarded = /^\/api\/(auth|me|admin)(\/|$)/.test(config.path);
    if (config.method !== 'GET' && guarded) headers['X-Rayza-Request'] = '1';
    if (config.json !== undefined) headers['Content-Type'] = 'application/json';

    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(
      () => {
        timedOut = true;
        controller.abort();
      },
      config.timeoutMs ?? options.timeoutMs ?? DEFAULT_TIMEOUT_MS,
    );
    const cancel = () => controller.abort();
    config.signal?.addEventListener('abort', cancel);
    if (config.signal?.aborted) cancel();

    const init: RequestInit & { next?: CallOptions['next'] } = {
      method: config.method,
      headers,
      credentials: options.credentials,
      signal: controller.signal,
      body: config.form ?? (config.json === undefined ? undefined : JSON.stringify(config.json)),
    };
    if (config.cache) init.cache = config.cache;
    if (config.next) init.next = config.next;

    try {
      const call = options.fetch ?? globalThis.fetch;
      const response = await call(url(config), init);
      // Read the whole body while the timeout still applies.
      const body = response.status === 204 ? null : await response.arrayBuffer();
      return new Response(body, { status: response.status, headers: response.headers });
    } catch (cause) {
      if (config.signal?.aborted) throw cause;
      throw new ApiError({ status: 0, code: timedOut ? 'TIMEOUT' : 'NETWORK_ERROR' });
    } finally {
      clearTimeout(timer);
      config.signal?.removeEventListener('abort', cancel);
    }
  }

  async function toError(response: Response): Promise<ApiError> {
    const parsed = errorSchema.safeParse(await response.json().catch(() => null));
    const retryAfter = Number(response.headers.get('Retry-After'));
    return new ApiError({
      status: response.status,
      code: parsed.success ? parsed.data.error.code : 'BAD_RESPONSE',
      fields: parsed.success ? parsed.data.error.fields : undefined,
      requestId: parsed.success ? parsed.data.error.requestId : undefined,
      retryAfterSeconds: retryAfter > 0 ? retryAfter : undefined,
    });
  }

  async function request(config: RequestConfig): Promise<Response> {
    // Only GET is retried, so nothing is ever done twice.
    const retries = config.method === 'GET' ? GET_RETRIES : 0;
    for (let attempt = 0; ; attempt += 1) {
      let error: ApiError;
      try {
        const response = await once(config);
        if (response.ok) return response;
        error = await toError(response);
      } catch (cause) {
        if (!(cause instanceof ApiError)) throw cause;
        error = cause;
      }
      const transient =
        error.code === 'NETWORK_ERROR' ||
        (RETRY_STATUSES.has(error.status) && error.code !== 'FEATURE_UNAVAILABLE');
      if (attempt >= retries || !transient) {
        // A wrong password is also a 401, so go by the code.
        if (error.code === 'UNAUTHENTICATED') options.onUnauthenticated?.();
        throw error;
      }
      const delay = (options.retryDelayMs ?? 300) * 3 ** attempt;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  return {
    baseUrl,
    async send(config) {
      await request(config);
    },
    async json(schema, config) {
      const response = await request(config);
      const parsed = schema.safeParse(await response.json().catch(() => undefined));
      if (parsed.success) return parsed.data;
      // Field paths only: values may be personal data.
      const where = parsed.error.issues.map((issue) => issue.path.join('.') || '(body)');
      const message = `${config.method} ${config.path} returned an unexpected shape: ${where.join(', ')}`;
      console.error(message);
      throw new ApiError({ status: response.status, code: 'BAD_RESPONSE' }, message);
    },
    async blob(config) {
      return (await request(config)).blob();
    },
  };
}

/** Keeps an id from changing which endpoint is called. */
export function segment(value: string): string {
  if (value === '' || value === '.' || value === '..') {
    throw new ApiError({ status: 404, code: 'NOT_FOUND' });
  }
  return encodeURIComponent(value);
}
