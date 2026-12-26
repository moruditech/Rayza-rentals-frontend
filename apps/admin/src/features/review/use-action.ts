import { ADMIN_DIALOG } from '@rayza/content';
import { useToast } from '@rayza/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { hasCode, problemText } from '../../lib/problem';
import { SESSION_KEY } from '../../lib/query-client';

/** Our words for an action the API refused. */
export function actionProblem(error: unknown): string {
  return hasCode(error, 'CONFLICT', 'NOT_FOUND') ? ADMIN_DIALOG.conflict : problemText(error);
}

/**
 * A decision. It ends with a message naming what changed, and everything on screen is read again,
 * because one decision can move several queues and always adds to the audit log.
 */
export function useAction<Input>(
  run: (input: Input) => Promise<unknown>,
  done: (input: Input) => string,
  problem: (error: unknown) => string = actionProblem,
) {
  const toast = useToast();
  const client = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSuccess: (_reply, input) => toast(done(input)),
    onError: (error) => toast(problem(error), 'bad'),
    onSettled: () =>
      client.invalidateQueries({ predicate: (query) => query.queryKey[0] !== SESSION_KEY[0] }),
  });
}
