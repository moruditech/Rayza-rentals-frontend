import type { Tenancy } from '@rayza/api-client';
import { useToast } from '@rayza/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { problemText } from '../../lib/problem';

/** One change to a room's rent records. The reply replaces what is on screen. */
export function useRentChange<Input>(
  listingId: string,
  run: (input: Input) => Promise<{ tenancies: Tenancy[] }>,
  done: string,
  onDone?: () => void,
) {
  const client = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: run,
    onSuccess: (reply) => {
      client.setQueryData(['tenancy', listingId], reply);
      void client.invalidateQueries({ queryKey: ['rent'] });
      toast(done);
      onDone?.();
    },
    onError: (error) => toast(problemText(error), 'bad'),
  });
}
