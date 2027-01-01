import { ADMIN_LANDLORDS, LISTING_STATUS_LABELS } from '@rayza/content';
import { Button, Modal } from '@rayza/ui';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../lib/api';
import { problemText } from '../../lib/problem';
import { useAction } from '../review/use-action';

/** A landlord's rooms. A wrong suspension is undone from here. */
export function RoomsDialog({ userId, onClose }: { userId: string; onClose: () => void }) {
  const rooms = useQuery({
    queryKey: ['landlord-rooms', userId],
    queryFn: ({ signal }) => adminApi.landlordRooms(userId, { signal }),
  });
  const lift = useAction(
    async (id: string) => {
      await adminApi.liftSuspension(id);
      await rooms.refetch();
    },
    () => ADMIN_LANDLORDS.lifted,
  );

  return (
    <Modal title={ADMIN_LANDLORDS.rooms} onClose={onClose}>
      {rooms.error ? <p>{problemText(rooms.error)}</p> : null}
      {rooms.data?.items.length === 0 ? <p className="muted">{ADMIN_LANDLORDS.noRooms}</p> : null}
      <ul className="room-list">
        {rooms.data?.items.map((room) => (
          <li key={room.id}>
            <span>
              <b>{room.areaName}</b> · {LISTING_STATUS_LABELS[room.status]}
              <br />
              {room.exactAddress}
            </span>
            {room.status === 'suspended' ? (
              <Button size="xs" disabled={lift.isPending} onClick={() => lift.mutate(room.id)}>
                {ADMIN_LANDLORDS.lift}
              </Button>
            ) : null}
          </li>
        ))}
      </ul>
      <div className="row-e">
        <Button size="sm" onClick={onClose}>
          {ADMIN_LANDLORDS.close}
        </Button>
      </div>
    </Modal>
  );
}
