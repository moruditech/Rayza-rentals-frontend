import type { Listing, ListingInput, Property, PropertyInput } from '@rayza/api-client';
import { EDITOR } from '@rayza/content';
import { z } from 'zod';
import { parseDate, writeDate } from './dates';

export const MAX_ITEMS = 10;
export const MAX_ITEM_LENGTH = 100;
/** The three the prototype offers. Others already on a room are kept. */
export const OFFERED = ['water', 'electricity', 'wifi'] as const;

const rent = z
  .string()
  .refine((v) => v === '' || Number(v) >= 100, EDITOR.errors.rentLow)
  .refine((v) => v === '' || Number(v) <= 20000, EDITOR.errors.rentHigh);

export const editorSchema = z.object({
  propertyId: z.string(),
  areaId: z.string(),
  landmarks: z.string().max(300, EDITOR.errors.landmark),
  address: z
    .string()
    .trim()
    .max(200, EDITOR.errors.address)
    .refine((v) => v === '' || v.length >= 5, EDITOR.errors.address),
  livesOnProperty: z.boolean(),
  roomType: z.enum(['single_room', 'bachelor_flat', 'shared_room', 'room_with_bathroom']),
  rent,
  deposit: z.string().refine((v) => v === '' || Number(v) <= 20000, EDITOR.errors.deposit),
  availableFrom: z
    .string()
    .refine((v) => v.trim() === '' || parseDate(v) !== null, EDITOR.errors.date),
  water: z.boolean(),
  electricity: z.boolean(),
  wifi: z.boolean(),
  sharing: z.enum(['private_room', 'shared_with_1', 'shared_with_2_plus']),
  monthToMonth: z.boolean(),
  weeklyPaymentAccepted: z.boolean(),
  noPayslipRequired: z.boolean(),
  shortStayAccepted: z.boolean(),
  rules: z.array(z.string()).max(MAX_ITEMS),
  otherInclusions: z.array(z.string()).max(MAX_ITEMS),
  description: z.string().trim().max(1000, EDITOR.errors.description),
});

export type EditorValues = z.infer<typeof editorSchema>;

const rands = (cents: number | null) => (cents === null ? '' : String(Math.round(cents / 100)));

export function propertyValues(property: Property | undefined) {
  return {
    propertyId: property?.id ?? '',
    areaId: property?.areaId ?? '',
    landmarks: property?.landmarks ?? '',
    address: property?.exactAddress ?? '',
    livesOnProperty: property?.livesOnProperty ?? false,
  };
}

export function toForm(listing?: Listing, property?: Property): EditorValues {
  const has = (name: (typeof OFFERED)[number], otherwise: boolean) =>
    listing ? listing.inclusions.includes(name) : otherwise;
  return {
    ...propertyValues(property),
    roomType: listing?.roomType ?? 'single_room',
    rent: rands(listing?.rentCents ?? null),
    deposit: rands(listing?.depositCents ?? null),
    availableFrom: listing?.availableFrom ? writeDate(listing.availableFrom) : '',
    water: has('water', true),
    electricity: has('electricity', true),
    wifi: has('wifi', false),
    sharing: listing?.sharing ?? 'private_room',
    monthToMonth: listing?.terms.monthToMonth ?? true,
    weeklyPaymentAccepted: listing?.terms.weeklyPaymentAccepted ?? false,
    noPayslipRequired: listing?.terms.noPayslipRequired ?? false,
    shortStayAccepted: listing?.terms.shortStayAccepted ?? false,
    rules: listing?.rules ?? [],
    otherInclusions: listing?.otherInclusions ?? [],
    description: listing?.description ?? '',
  };
}

/** A property needs an area and a street address before the API will keep it. */
export const hasPlace = (values: EditorValues): boolean =>
  values.areaId !== '' && values.address.trim().length >= 5;

export function propertyInput(values: EditorValues): PropertyInput {
  return {
    areaId: values.areaId,
    exactAddress: values.address.trim(),
    landmarks: values.landmarks.trim(),
    livesOnProperty: values.livesOnProperty,
  };
}

export function propertyChanged(values: EditorValues, property: Property): boolean {
  const next = propertyInput(values);
  return (
    next.areaId !== property.areaId ||
    next.exactAddress !== property.exactAddress ||
    next.landmarks !== (property.landmarks ?? '') ||
    next.livesOnProperty !== property.livesOnProperty
  );
}

export function inclusionsFor(values: EditorValues, listing: Listing): Listing['inclusions'] {
  const kept = listing.inclusions.filter((name) => !(OFFERED as readonly string[]).includes(name));
  const chosen = OFFERED.filter((name) => values[name]);
  const next = [...chosen, ...kept];
  // Same choices, same order: the API must not see a change that is not one.
  const same =
    next.length === listing.inclusions.length &&
    next.every((name) => listing.inclusions.includes(name));
  return same ? listing.inclusions : next;
}

export function listingInput(values: EditorValues, listing: Listing): ListingInput {
  const cents = (text: string) => Number(text) * 100;
  const date = parseDate(values.availableFrom);
  return {
    propertyId: values.propertyId,
    roomType: values.roomType,
    ...(values.rent === '' ? {} : { rentCents: cents(values.rent) }),
    // An empty deposit means there is none, once the rent is filled in.
    ...(values.deposit === '' && values.rent === '' ? {} : { depositCents: cents(values.deposit) }),
    inclusions: inclusionsFor(values, listing),
    sharing: values.sharing,
    terms: {
      monthToMonth: values.monthToMonth,
      weeklyPaymentAccepted: values.weeklyPaymentAccepted,
      noPayslipRequired: values.noPayslipRequired,
      shortStayAccepted: values.shortStayAccepted,
    },
    rules: values.rules,
    otherInclusions: values.otherInclusions,
    description: values.description.trim(),
    availableFrom: date,
  };
}

export function addItem(items: string[], text: string): string[] {
  const item = text.trim().slice(0, MAX_ITEM_LENGTH);
  if (!item || items.length >= MAX_ITEMS || items.includes(item)) return items;
  return [...items, item];
}
