import { ROOMS } from '@rayza/content';
import { Button, Menu, MenuItem } from '@rayza/ui';
import { roomActions, type Room, type RoomAction } from './model';

export function RoomActions({
  room,
  busy,
  onAction,
}: {
  room: Room;
  busy: boolean;
  onAction: (id: string, action: RoomAction) => void;
}) {
  const { main, more } = roomActions(room.listing.status);
  return (
    <>
      {main ? (
        <Button size="xs" disabled={busy} onClick={() => onAction(room.listing.id, main.action)}>
          {main.label}
        </Button>
      ) : null}
      {more.length > 0 ? (
        <Menu label={ROOMS.moreFor(room.title)}>
          {more.map(({ action, label, danger }) => (
            <MenuItem
              key={action}
              danger={danger}
              disabled={busy}
              onClick={(event) => {
                event.currentTarget.closest('details')?.removeAttribute('open');
                onAction(room.listing.id, action);
              }}
            >
              {label}
            </MenuItem>
          ))}
        </Menu>
      ) : null}
    </>
  );
}
