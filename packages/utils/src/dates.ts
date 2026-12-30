const MONTHS =
  'January February March April May June July August September October November December'.split(
    ' ',
  );

const monthName = (number: number) => MONTHS[number - 1] ?? '';

/** "2027-02-01" becomes "1 February 2027". */
export function dayText(date: string): string {
  const [year, month, day] = date.split('-').map(Number) as [number, number, number];
  return `${day} ${monthName(month)} ${year}`;
}

/** "2027-02" becomes "February 2027". */
export function monthText(month: string): string {
  const [year, number] = month.split('-').map(Number) as [number, number];
  return `${monthName(number)} ${year}`;
}

/** The date in South Africa, as YYYY-MM-DD, a number of days from now. */
export function sastDate(offsetDays = 0, now = new Date()): string {
  return new Date(now.getTime() + 7_200_000 + offsetDays * 86_400_000).toISOString().slice(0, 10);
}
