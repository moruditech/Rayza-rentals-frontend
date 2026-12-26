/** Times are shown as they are in Witbank, whatever the computer is set to. */
const TIME_ZONE = 'Africa/Johannesburg';

const stamp = new Intl.DateTimeFormat('en-ZA', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: TIME_ZONE,
});

/** "17 Dec, 16:02" */
export function formatStamp(iso: string): string {
  const parts = Object.fromEntries(
    stamp.formatToParts(new Date(iso)).map((part) => [part.type, part.value]),
  );
  return `${parts.day} ${parts.month?.slice(0, 3)}, ${parts.hour}:${parts.minute}`;
}

/** "Thu" for a date such as 2026-12-17. */
export function dayName(date: string): string {
  return new Intl.DateTimeFormat('en-GB', { weekday: 'short', timeZone: 'UTC' }).format(
    new Date(`${date}T00:00:00Z`),
  );
}

/** "3 h ago" / "3 h": hours under two days, then days. */
export function waited(iso: string, now = new Date()): string {
  const hours = Math.max(0, Math.floor((now.getTime() - new Date(iso).getTime()) / 3_600_000));
  if (hours < 1) return 'under 1 h';
  return hours < 48 ? `${hours} h` : `${Math.floor(hours / 24)} days`;
}

/** "Saturday 19 Dec" for a date such as 2026-12-19. Other text is returned as it is. */
export function longDay(date: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
  const at = new Date(`${date}T00:00:00Z`);
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(at);
  return `${part({ weekday: 'long' })} ${at.getUTCDate()} ${part({ month: 'short' }).slice(0, 3)}`;
}

const calendarDay = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE });

/** "today", "1 day ago" or "2 days ago", counted in calendar days. */
export function daysAgo(iso: string, now = new Date()): string {
  const day = (date: Date) => Date.parse(calendarDay.format(date));
  const days = Math.max(0, Math.round((day(now) - day(new Date(iso))) / 86_400_000));
  if (days === 0) return 'today';
  return `${days} day${days === 1 ? '' : 's'} ago`;
}
