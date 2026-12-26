import { Problem } from './problem';

/** A page that crashed, or whose code could not be downloaded. */
export function RootError() {
  return <Problem error={null} onRetry={() => window.location.reload()} />;
}
