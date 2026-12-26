import { ADMIN_LISTINGS } from '@rayza/content';
import { EmptyPanel } from '../../lib/empty-panel';
import { Loaded } from '../../lib/loaded';
import { useReports } from '../sla/queries';
import { Detail } from './detail';
import { hasPhotoMatch } from './model';
import { useListingQueue } from './queries';
import { Queue } from './queue';

/** The queue beside the chosen listing. */
export function Review({
  selectedId,
  onSelect,
}: {
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const queue = useListingQueue();
  const reports = useReports().data?.items ?? [];

  return (
    <Loaded query={queue}>
      {({ items }) => {
        const listing = items.find((item) => item.id === selectedId) ?? items[0];
        if (!listing) {
          return <EmptyPanel title={ADMIN_LISTINGS.emptyTitle} text={ADMIN_LISTINGS.emptyText} />;
        }
        return (
          <div className="md">
            <Queue listings={items} reports={reports} selectedId={listing.id} onSelect={onSelect} />
            <Detail
              key={listing.id}
              listing={listing}
              photoMatch={hasPhotoMatch(listing.id, reports)}
            />
          </div>
        );
      }}
    </Loaded>
  );
}
