import { SiteShell } from '../../../features/site/site-shell';

export default function RoomNotFound() {
  return (
    <SiteShell currentPath="/">
      <div className="wrap doc">
        <h1>Room not available</h1>
        <p className="lede">
          It may have been rented, hidden for review or removed. Browse the rooms that are free now.
        </p>
        <a className="btn pri" href="/">
          Browse rooms
        </a>
      </div>
    </SiteShell>
  );
}
