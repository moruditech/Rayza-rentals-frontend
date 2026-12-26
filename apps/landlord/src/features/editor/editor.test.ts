import type { Listing, ListingInput, Property } from '@rayza/api-client';
import { describe, expect, it } from 'vitest';
import { parseDate, writeDate } from './dates';
import { addRule, listingInput, toForm } from './form';
import { saveDraft, savesAsYouGo, type Draft, type SaveApi } from './save';

const property: Property = {
  id: 'p1',
  areaId: 'a1',
  areaName: 'Klarinet',
  townName: 'Witbank',
  exactAddress: '12 Acacia Street',
  latitude: null,
  longitude: null,
  landmarks: null,
  livesOnProperty: false,
};

const blank = { id: 'l1', status: 'draft', inclusions: [], terms: {} } as unknown as Listing;

function fakeApi(failUpdate = false) {
  const calls: string[] = [];
  let failing = failUpdate;
  const api: SaveApi = {
    createProperty: async () => (calls.push('property'), property),
    updateProperty: async () => (
      calls.push('patch property'),
      { property, listingsReturnedToReview: 2 }
    ),
    createListing: async () => (calls.push('listing'), blank),
    updateListing: async (_id: string, body: ListingInput) => {
      calls.push('patch listing');
      if (failing) {
        failing = false;
        throw new Error('offline');
      }
      return { ...blank, ...body } as Listing;
    },
  };
  return { api, calls };
}

const filled = { ...toForm(), areaId: 'a1', address: '12 Acacia Street', rent: '900' };

describe('dates', () => {
  it('reads written and ISO dates and rejects the rest', () => {
    expect(parseDate('1 Jan 2027')).toBe('2027-01-01');
    expect(parseDate('15 February 2027')).toBe('2027-02-15');
    expect(parseDate('2027-03-09')).toBe('2027-03-09');
    expect(parseDate('31 Feb 2027')).toBeNull();
    expect(parseDate('soon')).toBeNull();
    expect(writeDate('2027-01-01')).toBe('1 Jan 2027');
  });
});

describe('form', () => {
  it('sends cents, and no deposit means none', () => {
    const body = listingInput(filled, blank);
    expect(body).toMatchObject({ rentCents: 90000, depositCents: 0, availableFrom: null });
    expect(body.inclusions).toEqual(['water', 'electricity']);
  });

  it('keeps inclusions it does not offer, in their order when nothing changed', () => {
    const stored = { ...blank, inclusions: ['parking', 'water'] } as unknown as Listing;
    const values = toForm(stored, property);
    expect(listingInput(values, stored).inclusions).toEqual(['parking', 'water']);
    expect(listingInput({ ...values, wifi: true }, stored).inclusions).toEqual([
      'water',
      'wifi',
      'parking',
    ]);
  });

  it('adds house rules one at a time, without blanks or repeats', () => {
    expect(addRule([], '  No parties ')).toEqual(['No parties']);
    expect(addRule(['No parties'], 'No parties')).toEqual(['No parties']);
    expect(addRule(['a'], '  ')).toEqual(['a']);
  });
});

describe('saving', () => {
  it('waits for an area and an address', async () => {
    const { api, calls } = fakeApi();
    const result = await saveDraft(api, { properties: [] }, toForm(), () => {});
    expect(result.saved).toBe(false);
    expect(calls).toEqual([]);
  });

  it('never makes a second property or room after a failure', async () => {
    const { api, calls } = fakeApi(true);
    const draft: Draft = { properties: [] };
    let propertyId = '';
    const keep = (id: string) => (propertyId = id);
    await saveDraft(api, draft, filled, keep).catch(() => {});
    await saveDraft(api, draft, { ...filled, propertyId }, keep);
    expect(calls.filter((c) => c === 'property')).toEqual(['property']);
    expect(calls.filter((c) => c === 'listing')).toEqual(['listing']);
  });

  it('only saves as you go while tenants cannot see the room', () => {
    expect(savesAsYouGo(undefined)).toBe(true);
    expect(savesAsYouGo(blank)).toBe(true);
    expect(savesAsYouGo({ ...blank, status: 'active' })).toBe(false);
  });
});
