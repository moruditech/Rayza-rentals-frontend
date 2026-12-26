import { ADMIN_REPORTS } from '@rayza/content';

const LIMIT_HOURS = 48;
/** Highlighted from here down. */
const SOON_HOURS = 36;

export interface Due {
  hours: number;
  label: string;
  soon: boolean;
}

/** What is left of the 48 hours a report may wait. */
export function due(createdAt: string, now = new Date()): Due {
  const left = new Date(createdAt).getTime() + LIMIT_HOURS * 3_600_000 - now.getTime();
  const hours = Math.ceil(left / 3_600_000);
  return {
    hours,
    label: left > 0 ? `${hours} h` : ADMIN_REPORTS.overdue,
    soon: hours <= SOON_HOURS,
  };
}

export function byDeadline<Item extends { createdAt: string }>(items: Item[]): Item[] {
  return [...items].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}
