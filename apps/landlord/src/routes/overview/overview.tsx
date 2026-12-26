import { LANDLORD_NAV } from '@rayza/content';
import { AttentionPanel } from '../../features/listings/attention-panel';
import { AvailabilityMeters } from '../../features/listings/availability-meters';
import { OverviewTotals } from '../../features/listings/overview-totals';
import { useRoomAction, useRooms } from '../../features/listings/queries';
import { RecentRooms } from '../../features/listings/recent-rooms';
import { VerificationProgress } from '../../features/listings/verification-progress';
import { ViewsChart } from '../../features/listings/views-chart';
import { Problem } from '../../layouts/problem';
import { SignedInPage } from '../../layouts/signed-in-page';

function Overview() {
  const { rooms, tier, attention, ready, error, retry } = useRooms();
  const { run, busy } = useRoomAction();
  if (error) return <Problem error={error} onRetry={retry} />;
  if (!ready || !tier) return null;

  return (
    <div className="ov">
      <div className="ov-l">
        <AttentionPanel items={attention} busy={busy} onAction={run} />
        <OverviewTotals rooms={rooms} />
        <ViewsChart rooms={rooms} />
        <RecentRooms rooms={rooms} />
      </div>
      <div className="ov-r">
        <VerificationProgress tier={tier} />
        <AvailabilityMeters rooms={rooms} />
      </div>
    </div>
  );
}

export function Component() {
  return (
    <SignedInPage title={LANDLORD_NAV.overview}>
      <Overview />
    </SignedInPage>
  );
}
