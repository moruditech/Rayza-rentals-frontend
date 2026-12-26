import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../lib/api';

export function useListingQueue() {
  return useQuery({
    queryKey: ['listing-queue'],
    queryFn: ({ signal }) => adminApi.listingQueue({ signal }),
  });
}
