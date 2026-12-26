import { findRoute, mockReply, type MockScenario } from './routes';

export interface MockCall {
  url: URL;
  init: RequestInit;
}

/** A stand-in for fetch, built from the same table as the MSW handlers. */
export function createMockFetch(scenario: MockScenario = 'success') {
  const calls: MockCall[] = [];
  const mockFetch: typeof fetch = async (input, init = {}) => {
    const url = new URL(input instanceof Request ? input.url : input);
    calls.push({ url, init });
    const route = findRoute(init.method ?? 'GET', url.pathname);
    if (!route) return new Response(null, { status: 404 });
    const reply = mockReply(route, scenario);
    const body =
      reply.body === null
        ? null
        : typeof reply.body === 'string'
          ? reply.body
          : JSON.stringify(reply.body);
    return new Response(body, { status: reply.status, headers: reply.headers });
  };
  return { fetch: mockFetch, calls };
}
