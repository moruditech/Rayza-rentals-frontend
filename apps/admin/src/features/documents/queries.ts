import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../lib/api';

export function useVerifications() {
  return useQuery({
    queryKey: ['verifications'],
    queryFn: ({ signal }) => adminApi.verifications(undefined, { signal }),
  });
}
