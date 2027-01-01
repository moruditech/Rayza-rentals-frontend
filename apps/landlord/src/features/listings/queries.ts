import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { RentSummary } from '@rayza/api-client';
import { RENT, ROOMS } from '@rayza/content';
import { useToast } from '@rayza/ui';
import { useMemo } from 'react';
import { useNavigate } from 'react-router';
import { landlordApi, publicApi } from '../../lib/api';
import { hasCode, problemText } from '../../lib/problem';
import { attentionFor } from './attention';
import { buildRooms, type RoomAction } from './model';

export const useListings = () =>
  useQuery({
    queryKey: ['listings'],
    queryFn: ({ signal }) => landlordApi.listings({ signal }),
  });

export const useProperties = () =>
  useQuery({
    queryKey: ['properties'],
    queryFn: ({ signal }) => landlordApi.properties({ signal }),
  });

export const useStats = () =>
  useQuery({
    queryKey: ['stats'],
    queryFn: ({ signal }) => landlordApi.stats(undefined, { signal }),
  });

export const useVerifications = () =>
  useQuery({
    queryKey: ['verifications'],
    queryFn: ({ signal }) => landlordApi.verifications({ signal }),
  });

/** Extras on a room's row. The list still shows if they cannot be loaded. */
export const useWaiting = () =>
  useQuery({
    queryKey: ['waiting'],
    queryFn: ({ signal }) => landlordApi.waitingCounts({ signal }),
  });

export const useRent = () =>
  useQuery({
    queryKey: ['rent'],
    queryFn: ({ signal }) => landlordApi.rentSummaries({ signal }),
  });

export const useLocations = () =>
  useQuery({
    queryKey: ['locations'],
    queryFn: ({ signal }) => publicApi.locations({ signal }),
  });

/** Everything the overview, the table and the menu counts show. */
export function useRooms() {
  const listings = useListings();
  const properties = useProperties();
  const stats = useStats();
  const verifications = useVerifications();
  const waiting = useWaiting();
  const rent = useRent();
  const all = [listings, properties, stats, verifications];

  const rooms = useMemo(
    () =>
      buildRooms(
        listings.data?.items ?? [],
        stats.data?.items ?? [],
        properties.data?.items ?? [],
        new Date(),
        waiting.data?.items,
        rent.data?.items,
      ),
    [listings.data, stats.data, properties.data, waiting.data, rent.data],
  );
  const tier = verifications.data?.tier;
  const hasDocuments = (verifications.data?.items ?? []).some(
    (item) => item.kind === 'documents' && item.status !== 'rejected',
  );

  return {
    rooms,
    tier,
    attention: attentionFor(rooms, tier, hasDocuments),
    ready: all.every((query) => query.data !== undefined),
    loaded: listings.data !== undefined,
    error: all.find((query) => query.isError && query.data === undefined)?.error,
    retry: () => all.forEach((query) => void query.refetch()),
  };
}

export function useRoomAction() {
  const client = useQueryClient();
  const navigate = useNavigate();
  const toast = useToast();
  const refresh = () => {
    client.invalidateQueries({ queryKey: ['listings'] });
    client.invalidateQueries({ queryKey: ['stats'] });
  };
  const mutation = useMutation({
    mutationFn: async ({
      id,
      action,
    }: {
      id: string;
      action: Exclude<RoomAction, 'edit' | 'comingSoon' | 'rent' | 'copy'>;
    }) => {
      if (action !== 'delete') return landlordApi.listingAction(id, action);
      await landlordApi.deleteListing(id);
      return undefined;
    },
    onSuccess: (listing, { action }) => {
      const reviewing = action === 'relist' && listing?.status === 'pending_review';
      toast(reviewing ? ROOMS.relistReview : ROOMS.done[action]);
      refresh();
    },
    onError: (error) => {
      toast(hasCode(error, 'CONFLICT', 'NOT_FOUND') ? ROOMS.changed : problemText(error), 'bad');
      refresh();
    },
  });

  const copy = useMutation({
    mutationFn: (id: string) => landlordApi.copyListing(id),
    onSuccess: async (listing) => {
      toast(ROOMS.copied);
      await client.invalidateQueries({ queryKey: ['listings'] });
      void navigate(`/listings/${listing.id}/edit`);
    },
    onError: (error) => toast(problemText(error), 'bad'),
  });

  return {
    busy: mutation.isPending || copy.isPending,
    run: (id: string, action: RoomAction) => {
      if (action === 'edit') void navigate(`/listings/${id}/edit`);
      else if (action === 'rent') void navigate(`/listings/${id}/rent`);
      // A room with a tenant can only be relisted after they have moved out.
      else if (
        action === 'relist' &&
        client
          .getQueryData<{ items: RentSummary[] }>(['rent'])
          ?.items.some((item) => item.listingId === id)
      ) {
        toast(RENT.moveOutFirst, 'bad');
        void navigate(`/listings/${id}/rent`);
      } else if (action === 'copy') copy.mutate(id);
      // Coming soon has its own dialog.
      else if (action !== 'comingSoon') mutation.mutate({ id, action });
    },
  };
}
