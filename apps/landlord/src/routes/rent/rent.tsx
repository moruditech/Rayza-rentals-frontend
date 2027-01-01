import { RENT } from '@rayza/content';
import { Button, Icon, Panel } from '@rayza/ui';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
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
  const [adding, setAdding] = useState(false);
  const records = useQuery({
    queryKey: ['tenancy', listingId],
    queryFn: ({ signal }) => landlordApi.tenancies(listingId, { signal }),
    enabled: room !== undefined,
  });

  if (error) return <Problem error={error} onRetry={retry} />;
  if (!ready || !account) return null;
  if (!room) return <p>{RENT.notFound}</p>;
  if (records.error)
    return <Problem error={records.error} onRetry={() => void records.refetch()} />;
  if (!records.data) return null;

  const { tenancies } = records.data;
  const rented = room.listing.status === 'rented';

  return (
    <div className="rent-page">
      <Link className="back" to="/listings">
        <Icon name="back" size={18} /> {RENT.back}
      </Link>
      <p className="rent-room">{room.title}</p>
      {tenancies.map((tenancy) => (
        <TenancyView
          key={tenancy.tenantId}
          tenancy={tenancy}
          landlord={account.fullName}
          room={room.title}
        />
      ))}
      {!rented ? (
        tenancies.length === 0 ? (
          <p>{RENT.notRented}</p>
        ) : null
      ) : tenancies.length === 0 || adding ? (
        <Panel title={RENT.addTenant}>
          <div className="rent-b">
            <TenantForm
              key={tenancies.length}
              listingId={listingId}
              rentCents={room.listing.rentCents}
              onDone={() => setAdding(false)}
            />
          </div>
        </Panel>
      ) : (
        <Button onClick={() => setAdding(true)}>{RENT.addAnother}</Button>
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
