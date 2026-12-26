import { AVAILABILITY, LANDLORD_NAV } from '@rayza/content';
import { Callout } from '@rayza/ui';
import { useSearchParams } from 'react-router';
import { useSession } from '../../features/session/queries';
import { BareLayout } from '../../layouts/bare-layout';
import { AvailabilityAnswer } from './availability-answer';

export function Component() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const session = useSession();

  return (
    <BareLayout title={LANDLORD_NAV.availability} signedIn={Boolean(session.data)}>
      {token ? (
        <AvailabilityAnswer token={token} />
      ) : (
        <Callout tone="bad">{AVAILABILITY.badLink}</Callout>
      )}
    </BareLayout>
  );
}
