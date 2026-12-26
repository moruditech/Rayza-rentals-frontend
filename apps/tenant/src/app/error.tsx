'use client';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="wrap doc">
      <h1>Something went wrong on our side</h1>
      <p className="lede">{error.digest ? `Request ID: ${error.digest}` : 'Please try again.'}</p>
      <button type="button" className="btn pri" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
