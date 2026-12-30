import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { adminApi } from '../../lib/api';

const AUDIT_PAGE = 50;

export function useStats() {
  return useQuery({
    queryKey: ['stats'],
    queryFn: ({ signal }) => adminApi.stats({ signal }),
  });
}

export function useSystemStatus(enabled = true) {
  return useQuery({
    enabled,
    queryKey: ['system'],
    queryFn: ({ signal }) => adminApi.systemStatus({ signal }),
  });
}

export function useRecentActivity(enabled = true) {
  return useQuery({
    enabled,
    queryKey: ['audit', 'recent'],
    queryFn: ({ signal }) => adminApi.auditLogs({ limit: 5 }, { signal }),
  });
}

export function useAuditLog() {
  return useInfiniteQuery({
    queryKey: ['audit', 'all'],
    queryFn: ({ pageParam, signal }) =>
      adminApi.auditLogs({ limit: AUDIT_PAGE, cursor: pageParam }, { signal }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
  });
}

export function useTeam(enabled = true) {
  return useQuery({
    enabled,
    queryKey: ['team'],
    queryFn: ({ signal }) => adminApi.team({ signal }),
  });
}
