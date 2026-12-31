import type { StaffRole } from '@rayza/api-client';

export type Page =
  | '/'
  | '/listings'
  | '/verifications'
  | '/reports'
  | '/contact-requests'
  | '/landlords'
  | '/locations'
  | '/blocklist'
  | '/team'
  | '/audit-log'
  | '/security'
  | '/system';

/** What each role can open. The API enforces the same rules; this only hides what it would refuse. */
const PAGES: Record<Exclude<StaffRole, 'super_admin'>, readonly Page[]> = {
  reviewer: ['/', '/listings', '/verifications', '/reports', '/landlords', '/security'],
  field_agent: ['/', '/verifications', '/landlords', '/security'],
};

export function canOpen(role: StaffRole, path: string): boolean {
  if (role === 'super_admin') return true;
  return (PAGES[role] as readonly string[]).includes(path);
}

export function canAddLandlords(role: StaffRole): boolean {
  return role !== 'reviewer';
}

export function isPage(path: string): path is Page {
  return [
    '/reports',
    '/listings',
    '/contact-requests',
    '/locations',
    '/blocklist',
    '/team',
    '/audit-log',
    '/security',
  ].includes(path);
}
