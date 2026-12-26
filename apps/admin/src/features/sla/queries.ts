import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../lib/api';

export function useReports() {
  return useQuery({
    queryKey: ['reports'],
    queryFn: ({ signal }) => adminApi.reports({ signal }),
  });
}
