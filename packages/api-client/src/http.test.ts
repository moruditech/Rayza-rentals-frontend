import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { ApiError } from './errors';
import { createHttp, segment, type RequestConfig } from './http';

const schema = z.object({ ok: z.boolean() });
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });
const problem = (code: string) => ({
  error: { code, message: 'x', fields: { name: ['Required'] } },
});
const get: RequestConfig = { method: 'GET', path: '/api/me' };

/** Each call takes the next step; the last one repeats. */
function setup(...steps: (() => Response | Promise<Response>)[]) {
  const state = { calls: 0, signedOut: 0 };
  const http = createHttp({
    baseUrl: 'https://api.example.com/',
    credentials: 'include',
    retryDelayMs: 0,
    onUnauthenticated: () => (state.signedOut += 1),
    fetch: async () => {
      const step = steps[Math.min(state.calls, steps.length - 1)];
      state.calls += 1;
      if (!step) throw new Error('No step');
      return step();
    },
  });
  return { http, state };
}

async function failure(run: Promise<unknown>): Promise<ApiError> {
  try {
    await run;
  } catch (error) {
    if (error instanceof ApiError) return error;
    throw error;
  }
  throw new Error('Expected the call to fail');
}

const offline = () => Promise.reject(new TypeError('offline'));

describe('request layer', () => {
  it('retries a GET and then succeeds', async () => {
    const { http, state } = setup(
      offline,
      () => reply(503, {}),
      () => reply(200, { ok: true }),
    );
    expect(await http.json(schema, get)).toEqual({ ok: true });
    expect(state.calls).toBe(3);
  });

  it('gives up on a GET after three tries', async () => {
    const { http, state } = setup(offline);
    expect((await failure(http.send(get))).code).toBe('NETWORK_ERROR');
    expect(state.calls).toBe(3);
  });

  it('never retries a change', async () => {
    for (const method of ['POST', 'PATCH', 'DELETE'] as const) {
      const { http, state } = setup(offline);
      await failure(http.send({ method, path: '/api/me' }));
      expect(state.calls).toBe(1);
    }
  });

  it('reads field errors', async () => {
    const { http } = setup(() => reply(400, problem('VALIDATION_FAILED')));
    const error = await failure(http.send(get));
    expect(error.kind).toBe('validation');
    expect(error.fields).toEqual({ name: ['Required'] });
  });

  it('calls onUnauthenticated for an ended session, not a wrong password', async () => {
    const ended = setup(() => reply(401, problem('UNAUTHENTICATED')));
    await failure(ended.http.send(get));
    expect(ended.state.signedOut).toBe(1);
    const wrong = setup(() => reply(401, problem('INVALID_CREDENTIALS')));
    await failure(wrong.http.send(get));
    expect(wrong.state.signedOut).toBe(0);
  });

  it('treats an unexpected shape as a server failure', async () => {
    const { http } = setup(() => reply(200, { ok: 'yes' }));
    const error = await failure(http.json(schema, get));
    expect(error.code).toBe('BAD_RESPONSE');
    expect(error.kind).toBe('server');
  });

  it('ignores extra fields', async () => {
    const { http } = setup(() => reply(200, { ok: true, later: 1 }));
    expect(await http.json(schema, get)).toEqual({ ok: true });
  });

  it('times out', async () => {
    const http = createHttp({
      baseUrl: 'https://api.example.com',
      credentials: 'omit',
      timeoutMs: 5,
      fetch: (_input, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
        }),
    });
    expect((await failure(http.send(get))).code).toBe('TIMEOUT');
  });

  it('refuses an id that would change the path', () => {
    expect(() => segment('..')).toThrow(ApiError);
    expect(segment('a/b')).toBe('a%2Fb');
  });
});
