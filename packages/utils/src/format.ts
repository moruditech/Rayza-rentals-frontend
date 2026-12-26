/** 180000 cents becomes "R1 800", as in the prototypes. */
export function formatRand(cents: number): string {
  return 'R' + String(Math.round(cents / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

export function daysAgo(days: number): string {
  if (days === 0) return 'today';
  if (days === 1) return 'yesterday';
  return `${days} days ago`;
}

const DAY_MS = 86_400_000;
/** South Africa is two hours ahead of UTC all year. */
const SAST_MS = 7_200_000;
const calendarDay = (time: number) => Math.floor((time + SAST_MS) / DAY_MS);
const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');

/** Calendar days in South Africa between a moment and now. Never negative. */
export function daysSince(iso: string, now = new Date()): number {
  return Math.max(0, calendarDay(now.getTime()) - calendarDay(Date.parse(iso)));
}

/** "2027-01-01" becomes "1 Jan 2027", "Now" once reached, or "As soon as possible" with no date. */
export function availability(date: string | null, now = new Date()): string {
  if (date === null) return 'As soon as possible';
  if (calendarDay(Date.parse(date)) <= calendarDay(now.getTime())) return 'Now';
  const [year, month, day] = date.split('-').map(Number);
  return `${day} ${MONTHS[(month ?? 1) - 1]} ${year}`;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}
