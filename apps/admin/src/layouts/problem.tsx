import { PROBLEMS } from '@rayza/content';
import { Button, Callout } from '@rayza/ui';
import { problemText } from '../lib/problem';

/** Shown in place of a page that could not load. */
export function Problem({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <main id="main" className="cont">
      <Callout tone="bad">{problemText(error)}</Callout>
      <p className="retry">
        <Button onClick={onRetry}>{PROBLEMS.retry}</Button>
      </p>
    </main>
  );
}
