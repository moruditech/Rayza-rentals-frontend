/** Made-up data in the shapes of api-spec/openapi.json. No real people or places of residence. */
export const ID = '000000000000000000000001';
const AT = '2026-01-15T08:00:00.000Z';
const DAY = '2026-02-01';

export const location = {
  id: ID,
  type: 'area',
  name: 'Example Area',
  slug: 'example-area',
  parentId: null,
  active: true,
};

const card = {
  slug: 'example-room',
  roomType: 'single_room',
  rentCents: 180000,
  area: { name: 'Example Area', townName: 'Witbank' },
  terms: ['monthToMonth'],
  inclusions: ['water', 'electricity'],
  otherInclusions: [],
  tier: 'documents_checked',
  freeFrom: null,
  lastConfirmedAvailableAt: AT,
  thumbUrl: null,
  thumbWidth: null,
  thumbHeight: null,
};

export const searchPage = {
  items: [card],
  nextCursor: null,
  total: 1,
  facets: {
    areas: { [ID]: 1 },
    roomTypes: { single_room: 1 },
    terms: { monthToMonth: 1 },
    utilities: 1,
    sharing: { private: 1, shared: 0 },
    visited: 0,
    rentHistogram: [0, 1],
    withoutMaxRent: 1,
  },
};

const termFlags = {
  monthToMonth: true,
  weeklyPaymentAccepted: false,
  noPayslipRequired: false,
  shortStayAccepted: false,
};

const photo = { thumbUrl: null, displayUrl: null, width: 800, height: 600 };

export const publicListing = {
  ...card,
  taken: false,
  terms: termFlags,
  depositCents: 180000,
  sharing: 'private_room',
  occupants: 1,
  rules: ['No smoking indoors'],
  description: 'An example room.',
  availableFrom: DAY,
  photos: [photo],
  landlordName: 'Example Landlord',
  shareImageUrl: null,
  landmarks: null,
  approximateLocation: null,
};

export const sitemap = {
  rooms: [{ slug: 'example-room', updatedAt: AT }],
  areas: [{ id: ID, slug: 'example-area', name: 'Example Area', rooms: 1 }],
};

export const availability = {
  areaName: 'Example Area',
  roomType: 'single_room' as const,
  rentCents: 150000,
  expiresAt: AT,
};

export const account = {
  id: ID,
  role: 'landlord',
  fullName: 'Example Landlord',
  email: 'landlord@example.com',
  mobile: null,
  whatsappNumber: null,
  twoStep: false,
  staffRole: null,
};

export const property = {
  id: ID,
  areaId: ID,
  areaName: 'Example Area',
  townName: 'Witbank',
  exactAddress: '1 Example Street',
  latitude: null,
  longitude: null,
  landmarks: null,
  livesOnProperty: true,
};

export const listing = {
  id: ID,
  slug: 'example-room',
  status: 'draft',
  propertyId: ID,
  area: { id: ID, name: 'Example Area', townName: 'Witbank' },
  roomType: 'single_room',
  rentCents: 180000,
  depositCents: null,
  inclusions: ['water'],
  otherInclusions: [],
  sharing: null,
  occupants: null,
  rules: ['No smoking indoors'],
  description: '',
  terms: termFlags,
  availableFrom: null,
  photos: [{ ...photo, id: ID }],
  expiresAt: null,
  changesPending: false,
  reviewNote: null,
  freeFrom: null,
  tier: 'registered',
  createdAt: AT,
  updatedAt: AT,
};

export const rentSummary = {
  listingId: ID,
  tenantId: ID,
  name: 'Example Tenant',
  state: 'due',
  month: '2026-02',
  dueDate: '2026-02-01',
  balanceCents: 180000,
};

export const tenancy = {
  ...rentSummary,
  name: 'Example Tenant',
  mobile: '+27000000000',
  rentCents: 180000,
  dueDay: 1,
  moveInDate: '2026-01-01',
  openingCents: 0,
  depositCents: 180000,
  depositPaidCents: 180000,
  depositHeldCents: 130000,
  creditCents: 0,
  owedCents: 180000,
  statement: [
    { month: '2026-02', rentCents: 180000, chargesCents: 5000, paidCents: 0, owingCents: 185000 },
  ],
  charges: [{ id: '1', month: '2026-02', amountCents: 5000, label: 'Water' }],
  depositOut: [
    { id: '2', kind: 'deduction', amountCents: 50000, date: '2026-01-15', note: 'Window' },
  ],
  payments: [
    {
      id: '1',
      receiptNumber: 'ABC123-001',
      code: 'K7QM4XRD92TF',
      landlord: 'Example Landlord',
      room: 'Single room in Klarinet',
      changedOn: null,
      month: '2026-01',
      amountCents: 180000,
      paidOn: '2026-01-01',
      method: 'cash',
      kind: 'rent',
      balanceCents: 0,
    },
  ],
};

export const rentOverview = {
  month: '2026-02',
  expectedCents: 180000,
  receivedCents: 0,
  owedCents: 180000,
  items: [
    {
      listingId: ID,
      tenantId: ID,
      name: 'Example Tenant',
      room: 'Single room in Klarinet',
      state: 'due',
      expectedCents: 180000,
      receivedCents: 0,
      owedCents: 180000,
    },
  ],
};

export const listingStats = {
  days: 30,
  items: [{ listingId: ID, views: 4, whatsapp: 1, calls: 0, totalViews: 9, totalContacts: 2 }],
};

export const verification = {
  id: ID,
  kind: 'documents',
  status: 'submitted',
  listingId: null,
  preferredDay: null,
  note: '',
  reason: null,
  documents: [
    { id: ID, name: 'document.pdf', contentType: 'application/pdf', size: 1024, available: true },
  ],
  createdAt: AT,
  decidedAt: null,
};

export const adminListing = {
  ...listing,
  status: 'pending_review',
  landlordUserId: ID,
  landlordName: 'Example Landlord',
  mobile: null,
  whatsappNumber: null,
  exactAddress: '1 Example Street',
  landlordChecked: false,
  mobileCheck: null,
  whatsappCheck: null,
  previous: null,
};

export const adminVerification = {
  ...verification,
  landlordUserId: ID,
  landlordName: 'Example Landlord',
  tier: 'registered',
};

export const contactRequest = {
  id: ID,
  name: 'Example Person',
  mobile: '0000000000',
  message: 'An example message.',
  landlordUserId: null,
  createdAt: AT,
};

export const adminLandlord = {
  userId: ID,
  fullName: 'Example Landlord',
  email: 'landlord@example.com',
  mobile: null,
  whatsappNumber: null,
  tier: 'registered',
  suspended: false,
  invited: false,
};

export const adminRoom = {
  id: ID,
  status: 'active',
  areaName: 'Example Area',
  exactAddress: '1 Example Street',
};

export const adminReport = {
  id: ID,
  kind: 'report',
  reason: 'other',
  details: '',
  flagCount: 1,
  flagThreshold: 3,
  photoHash: null,
  createdAt: AT,
  overdue: false,
  landlordUserId: ID,
  room: {
    id: ID,
    slug: 'example-room',
    status: 'active',
    roomType: 'single_room',
    areaName: 'Example Area',
    rentCents: 180000,
    removed: false,
  },
  relatedRoomId: null,
};

export const reportSummary = { open: 1, overdue: 0, total: 1 };

export const blocklistEntry = {
  id: ID,
  type: 'email',
  hashPreview: 'abcd1234',
  reason: 'Example',
  createdAt: AT,
};

export const adminStats = {
  days: 30,
  listings: { active: 1 },
  views: 4,
  contacts: 1,
  daily: [{ date: DAY, views: 4, contacts: 1 }],
};

export const systemStatus = {
  database: 'ready',
  email: 'ready',
  storage: 'ready',
  encryption: 'ready',
  emailLookup: 'ready',
  nameSearch: 'ready',
  publicSiteUrl: 'ready',
  landlordAppUrl: 'ready',
  adminAppUrl: 'ready',
  assetsUrl: 'not_configured',
  storageProvider: 'r2',
  heldEmails: 0,
};

export const auditPage = {
  items: [
    {
      id: ID,
      at: AT,
      actorId: null,
      actorRole: 'system',
      action: 'example.action',
      entity: { type: 'listing', id: ID },
      fields: [],
      meta: {},
    },
  ],
  nextCursor: null,
};

export const staff = {
  id: '65f0c0a1b2c3d4e5f6a7b8c9',
  fullName: 'Ann Agent',
  email: 'ann@example.com',
  role: 'field_agent',
  status: 'active',
};

export const receiptCheck = {
  receiptNumber: 'ABC123-001',
  status: 'recorded',
  month: '2026-01',
  amountCents: 180000,
  paidOn: '2026-01-01',
  method: 'cash',
  landlord: 'Example Landlord',
  tenantInitials: 'E. T.',
  room: 'Single room in Klarinet',
  changedOn: null,
  kind: 'rent',
  balanceCents: 0,
};
