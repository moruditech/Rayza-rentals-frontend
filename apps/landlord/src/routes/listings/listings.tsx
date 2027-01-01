import { LANDLORD_NAV, RENT } from '@rayza/content';
import { Link } from 'react-router';
import { ListingsTable } from '../../features/listings/listings-table';
import { useRoomAction, useRooms } from '../../features/listings/queries';
import { Problem } from '../../layouts/problem';
import { SignedInPage } from '../../layouts/signed-in-page';

function Listings() {
  const { rooms, ready, error, retry } = useRooms();
  const { run, busy } = useRoomAction();
  if (error) return <Problem error={error} onRetry={retry} />;
  if (!ready) return null;
  return (
    <>
      {rooms.some((room) => room.rent !== null) ? (
        <p>
          <Link className="lk rent-link" to="/rent">
            {RENT.overview}
          </Link>
        </p>
      ) : null}
      <ListingsTable rooms={rooms} busy={busy} onAction={run} />
    </>
  );
}

export function Component() {
  return (
    <SignedInPage title={LANDLORD_NAV.listings}>
      <Listings />
    </SignedInPage>
  );
}
