import { PROBLEMS } from '@rayza/content';
import { Button, Callout } from '@rayza/ui';
import type { ReactNode } from 'react';
import { problemText } from './problem';

interface Read<Data> {
  data: Data | undefined;
  error: unknown;
  refetch: () => unknown;
}

/** Nothing while loading, the problem and a retry if it failed, otherwise the content. */
export function Loaded<Data>({
  query,
  children,
}: {
  query: Read<Data>;
  children: (data: Data) => ReactNode;
}) {
  if (query.data !== undefined) return <>{children(query.data)}</>;
  if (!query.error) return null;
  return (
    <>
      <Callout tone="bad">{problemText(query.error)}</Callout>
      <p className="retry">
        <Button onClick={() => void query.refetch()}>{PROBLEMS.retry}</Button>
      </p>
    </>
  );
}
