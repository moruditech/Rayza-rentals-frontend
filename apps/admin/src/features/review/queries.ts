import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../lib/api';

export function useListingQueue(enabled = true) {
  return useQuery({
    enabled,
    queryKey: ['listing-queue'],
    queryFn: ({ signal }) => adminApi.listingQueue({ signal }),
  });
}
