import type { Tenancy } from '@rayza/api-client';
import { RENT } from '@rayza/content';
import { dayText, formatRand } from '@rayza/utils';

/** Opens WhatsApp with the message typed. The landlord presses send. Nothing goes through Meta's API. */
export function reminderUrl(tenancy: Tenancy, from: string): string {
  const text = RENT.reminder({
    tenant: tenancy.name,
    amount: formatRand(tenancy.balanceCents),
    date: dayText(tenancy.dueDate),
    late: tenancy.state === 'late',
    from,
  });
  return `https://wa.me/${tenancy.mobile.replace(/^\+/, '')}?text=${encodeURIComponent(text)}`;
}
