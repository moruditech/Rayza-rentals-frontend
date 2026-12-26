import type { LandlordApi, Listing, Property } from '@rayza/api-client';
import { hasPlace, listingInput, propertyChanged, propertyInput, type EditorValues } from './form';

export type SaveApi = Pick<
  LandlordApi,
  'createProperty' | 'updateProperty' | 'createListing' | 'updateListing'
>;

export interface Draft {
  listing?: Listing;
  properties: Property[];
}

export type SaveResult =
  | { saved: false }
  | { saved: true; listing: Listing; roomsReturned: number };

/**
 * Saves the property, then the room. `draft` is updated as each call succeeds, so trying again
 * after a failure never creates a second property or room.
 */
export async function saveDraft(
  api: SaveApi,
  draft: Draft,
  values: EditorValues,
  onProperty: (id: string) => void,
): Promise<SaveResult> {
  if (!hasPlace(values)) return { saved: false };
  let roomsReturned = 0;
  let property = draft.properties.find((item) => item.id === values.propertyId);

  if (!property) {
    property = await api.createProperty(propertyInput(values));
    draft.properties = [...draft.properties, property];
    onProperty(property.id);
  } else if (propertyChanged(values, property)) {
    const reply = await api.updateProperty(property.id, propertyInput(values));
    roomsReturned = reply.listingsReturnedToReview;
    property = reply.property;
    const { id } = property;
    draft.properties = draft.properties.map((item) => (item.id === id ? reply.property : item));
  }

  draft.listing ??= await api.createListing(property.id);
  draft.listing = await api.updateListing(
    draft.listing.id,
    listingInput({ ...values, propertyId: property.id }, draft.listing),
  );
  return { saved: true, listing: draft.listing, roomsReturned };
}

/** Saving while moving between steps is only safe for a room tenants cannot see. */
export const savesAsYouGo = (listing: Listing | undefined): boolean =>
  !listing || listing.status === 'draft' || listing.status === 'rejected';
