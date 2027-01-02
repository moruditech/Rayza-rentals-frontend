'use client';

import { AREA_ALERT } from '@rayza/content';
import { formatRand } from '@rayza/utils';
import { browserApi } from '../../lib/browser-api';
import { EmailForm } from '../site/email-form';

/** "Email me new rooms in this area", up to the maximum rent chosen in the filters. */
export function AreaAlertForm({
  areaId,
  areaName,
  maxRand,
}: {
  areaId: string;
  areaName: string;
  maxRand: number | undefined;
}) {
  const maxRentCents = maxRand ? maxRand * 100 : undefined;
  return (
    <EmailForm
      title={AREA_ALERT.title(areaName, maxRentCents ? formatRand(maxRentCents) : undefined)}
      kept={AREA_ALERT.kept}
      send={async (email) => (await browserApi()).watchArea({ email, areaId, maxRentCents })}
    />
  );
}
