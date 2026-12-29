import type { StaffRole } from '@rayza/api-client';
import { useSession } from './queries';

/** The signed-in person's role. Pages under RequireSession always have one. */
export function useRole(): StaffRole {
  return useSession().data?.staffRole ?? 'field_agent';
}
