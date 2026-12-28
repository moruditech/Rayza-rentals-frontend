import { PROBLEMS } from '@rayza/content';
import { Problem } from '../../layouts/problem';
import { useListings, useLocations, useProperties, useVerifications } from '../listings/queries';
import { Editor } from './editor';

export function EditorLoader({ listingId }: { listingId?: string }) {
  const listings = useListings();
  const properties = useProperties();
  const locations = useLocations();
  const verifications = useVerifications();
  const all = [listings, properties, locations, verifications];

  const failed = all.find((query) => query.isError && query.data === undefined);
  if (failed) {
    return <Problem error={failed.error} onRetry={() => all.forEach((q) => void q.refetch())} />;
  }
  if (!listings.data || !properties.data || !locations.data || !verifications.data) return null;

  const listing = listings.data.items.find((item) => item.id === listingId);
  if (listingId && (!listing || listing.status === 'rented' || listing.status === 'suspended')) {
    return <p className="lede">{PROBLEMS.notFound}</p>;
  }

  return (
    <Editor
      key={listingId ?? 'new'}
      listing={listing}
      properties={properties.data.items}
      towns={locations.data.items.filter((item) => item.type === 'town' && item.active)}
      areas={locations.data.items.filter((item) => item.type === 'area' && item.active)}
      tier={verifications.data.tier}
      hasDocuments={verifications.data.items.some(
        (item) => item.kind === 'documents' && item.status !== 'rejected',
      )}
    />
  );
}
