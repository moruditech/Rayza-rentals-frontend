import { RENT } from '@rayza/content';
import { Icon, Panel } from '@rayza/ui';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router';
import { useRooms } from '../../features/listings/queries';
import { TenancyView } from '../../features/rent/tenancy-view';
import { TenantForm } from '../../features/rent/tenant-form';
import { useSession } from '../../features/session/queries';
import { Problem } from '../../layouts/problem';
import { SignedInPage } from '../../layouts/signed-in-page';
import { landlordApi } from '../../lib/api';

function Rent({ listingId }: { listingId: string }) {
  const { data: account } = useSession();
  const { rooms, ready, error, retry } = useRooms();
  const room = rooms.find((item) => item.listing.id === listingId);
  const tenancy = useQuery({
    queryKey: ['tenancy', listingId],
    queryFn: ({ signal }) => landlordApi.tenancy(listingId, { signal }),
    enabled: room !== undefined,
  });

  if (error) return <Problem error={error} onRetry={retry} />;
  if (!ready || !account) return null;
  if (!room) return <p>{RENT.notFound}</p>;
  if (tenancy.error) return <Problem error={tenancy.error} onRetry={() => void tenancy.refetch()} />;
  if (!tenancy.data) return null;

  return (
    <div className="rent-page">
      <Link className="back" to="/listings">
        <Icon name="back" size={18} /> {RENT.back}
      </Link>
      <p className="rent-room">{room.title}</p>
      {tenancy.data.tenancy ? (
        <TenancyView tenancy={tenancy.data.tenancy} room={room.title} landlord={account.fullName} />
      ) : room.listing.status === 'rented' ? (
        <Panel title={RENT.addTenant}>
          <div className="rent-b">
            <TenantForm listingId={listingId} rentCents={room.listing.rentCents} />
          </div>
        </Panel>
      ) : (
        <p>{RENT.notRented}</p>
      )}
    </div>
  );
}

export function Component() {
  const { listingId = '' } = useParams();
  return (
    <SignedInPage title={RENT.title}>
      <Rent key={listingId} listingId={listingId} />
    </SignedInPage>
  );
}
