export const ROOM_TYPE_LABELS = {
  single_room: 'Single room',
  bachelor_flat: 'Bachelor flat',
  shared_room: 'Shared room',
  room_with_bathroom: 'Room with bathroom',
} as const;

export const TERM_LABELS = {
  monthToMonth: 'Month-to-month',
  weeklyPaymentAccepted: 'Weekly or fortnightly',
  noPayslipRequired: 'No payslip required',
  shortStayAccepted: 'Short stay accepted',
} as const;

export const INCLUSION_LABELS = {
  water: 'Water included',
  electricity: 'Prepaid electricity',
  own_entrance: 'Own entrance',
  kitchen_access: 'Kitchen access',
  parking: 'Parking',
  wifi: 'Wi-Fi included',
  security: 'Security',
  private_bathroom: 'Private bathroom',
  laundry: 'Laundry',
} as const;

export const SHARING_LABELS = {
  private_room: 'Private room',
  shared_with_1: 'Shared with 1 other person',
  shared_with_2_plus: 'Shared with 2 or more people',
} as const;

export const SORT_LABELS = {
  recent: 'Recently confirmed',
  rent_asc: 'Rent, lowest first',
  rent_desc: 'Rent, highest first',
  verification: 'Verification level',
} as const;

export const ROOM_PAGE = {
  addressHint: 'The exact address is shared by the landlord after you contact them.',
  noRules: 'The landlord has not stated any.',
  noTerms: 'No special terms stated.',
  tierNotes: {
    visited: 'Our staff have visited this room and checked the landlord’s documents.',
    documents:
      'We checked this landlord’s ID and proof of ownership or control. We have not visited the room yet.',
  },
  beforeYouPay:
    'Do not send a deposit or booking fee before you have viewed the room and met the landlord. Rayza Rentals only advertises rooms. We are not a party to any lease and never handle rent or deposits.',
  noteStrong: 'Do not pay before viewing',
  noteRest: ' the room and meeting the landlord.',
} as const;
