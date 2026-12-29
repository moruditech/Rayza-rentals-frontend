import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../lib/api';

export function useReports(enabled = true) {
  return useQuery({
    enabled,
    queryKey: ['reports'],
    queryFn: ({ signal }) => adminApi.reports({ signal }),
  });
}
