import type { AdminListing } from '@rayza/api-client';
import { ADMIN_LISTINGS } from '@rayza/content';
import { Button } from '@rayza/ui';
import { adminApi } from '../../lib/api';
import { formatStamp } from '../../lib/dates';
import { useAction } from './use-action';

type Channel = 'mobile' | 'whatsapp';

/** The numbers tenants will use, with warnings and the record of having reached them. */
export function Numbers({ listing }: { listing: AdminListing }) {
  const confirm = useAction(
    (body: { channel: Channel; number: string }) => adminApi.confirmNumber(listing.id, body),
    () => ADMIN_LISTINGS.confirmSaved,
  );
  const rows = [
    ['mobile', ADMIN_LISTINGS.phone, listing.mobile, listing.mobileCheck],
    ['whatsapp', ADMIN_LISTINGS.whatsapp, listing.whatsappNumber, listing.whatsappCheck],
  ] as const;

  return (
    <ul className="nums">
      {rows.map(([channel, label, number, check]) =>
        number && check ? (
          <li key={channel}>
            <span>
              <span className="d">{label}</span>
              <a href={`tel:${number}`}>{number}</a>
              {check.blocked ? <span className="bad-text">{ADMIN_LISTINGS.blocked}</span> : null}
              {check.otherAccount ? (
                <span className="warn-text">{ADMIN_LISTINGS.otherAccount}</span>
              ) : null}
            </span>
            {check.confirmedAt ? (
              <span className="d">
                {ADMIN_LISTINGS.confirmedOn(formatStamp(check.confirmedAt))}
              </span>
            ) : (
              <Button
                disabled={confirm.isPending}
                onClick={() => confirm.mutate({ channel, number })}
              >
                {ADMIN_LISTINGS.confirm}
              </Button>
            )}
          </li>
        ) : null,
      )}
    </ul>
  );
}
