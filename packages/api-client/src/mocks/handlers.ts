import { http, HttpResponse, type HttpHandler } from 'msw';
import { mockReply, routes, type MockScenario } from './routes';

/** MSW handlers for every endpoint. Use with setupServer in tests or setupWorker in a browser. */
export function createHandlers(baseUrl: string, scenario: MockScenario = 'success'): HttpHandler[] {
  // Fixed paths first, so /listings/queue is not read as an id.
  const ordered = [...routes].sort((a, b) => a.path.split('{').length - b.path.split('{').length);
  return ordered.map((route) => {
    const method = route.method.toLowerCase() as 'get' | 'post' | 'patch' | 'delete';
    const path = `${baseUrl}${route.path.replace(/\{([^}]+)\}/g, ':$1')}`;
    return http[method](path, () => {
      const { status, body, headers } = mockReply(route, scenario);
      if (body === null) return new HttpResponse(null, { status, headers });
      if (typeof body === 'string') return new HttpResponse(body, { status, headers });
      return HttpResponse.json(body as Record<string, unknown>, { status, headers });
    });
  });
}
