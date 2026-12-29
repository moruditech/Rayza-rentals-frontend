import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../lib/api';

export function useContactRequests(enabled = true) {
  return useQuery({
    enabled,
    queryKey: ['contact-requests'],
    queryFn: ({ signal }) => adminApi.contactRequests({ signal }),
  });
}

export function useAdminLocations() {
  return useQuery({
    queryKey: ['locations'],
    queryFn: ({ signal }) => adminApi.locations({ signal }),
  });
}

export function useBlocklist() {
  return useQuery({
    queryKey: ['blocklist'],
    queryFn: ({ signal }) => adminApi.blocklist({ signal }),
  });
}
