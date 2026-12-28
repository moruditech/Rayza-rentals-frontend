import { ROOMS } from '@rayza/content';
import { State } from '@rayza/ui';
import { formatRand } from '@rayza/utils';
import { roomNote, type Room, type RoomAction } from './model';
import { RoomActions } from './room-actions';

/** Without onAction it is the short list on the overview. */
export function RoomRows({
  rooms,
  busy = false,
  onAction,
}: {
  rooms: Room[];
  busy?: boolean;
  onAction?: (id: string, action: RoomAction) => void;
}) {
  return rooms.map((room) => {
    const image = room.listing.photos[0]?.thumbUrl;
    return (
      <div className={onAction ? 'tr-r' : 'tr-r cmp'} key={room.listing.id}>
        <div className="c-room">
          {image ? (
            <img className="th" src={image} width="64" height="48" alt="" />
          ) : (
            <span className="th th-none" />
          )}
          <div>
            <div className="t">{room.title}</div>
            <div className="d">{room.landmark}</div>
            {roomNote(room) ? <div className="d r-note">{roomNote(room)}</div> : null}
          </div>
        </div>
        <div className="c-meta">
          <span className="c-st">
            <State status={room.listing.status} />
          </span>
          <span className="c-rent num">
            {room.listing.rentCents === null ? '–' : formatRand(room.listing.rentCents)}
          </span>
          <span className="c-v num">
            {room.views}
            <small className="u"> {ROOMS.views}</small>
          </span>
          {onAction ? (
            <>
              <span className="c-c num">
                {room.contacts}
                <small className="u"> {ROOMS.contacts}</small>
              </span>
              <span className="c-e num">
                {room.daysLeft === null ? (
                  '–'
                ) : (
                  <>
                    {room.daysLeft} day{room.daysLeft === 1 ? '' : 's'}
                    <small className="u"> {ROOMS.left}</small>
                  </>
                )}
              </span>
            </>
          ) : null}
        </div>
        {onAction ? (
          <div className="c-act">
            <RoomActions room={room} busy={busy} onAction={onAction} />
          </div>
        ) : null}
      </div>
    );
  });
}
