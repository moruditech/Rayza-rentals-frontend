import { ApiError } from '@rayza/api-client';

/** Server rendered, so it also shows without JavaScript. */
export function ApiDown({ error, retryHref }: { error: ApiError; retryHref: string }) {
  const limited = error.kind === 'rate_limited';
  return (
    <div className="wrap doc">
      <h1>{limited ? 'Too many requests' : 'Something went wrong on our side'}</h1>
      <p className="lede">
        {limited ? 'Wait a minute, then try again.' : 'Rooms cannot be shown right now.'}
        {error.requestId ? ` Request ID: ${error.requestId}` : ''}
      </p>
      <a className="btn pri" href={retryHref}>
        Try again
      </a>
    </div>
  );
}
