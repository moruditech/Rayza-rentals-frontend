/** Wording for tenant actions: contact, save, report, flag. */
export const ACTIONS = {
  whatsapp: 'WhatsApp the landlord',
  whatsappShort: 'WhatsApp',
  call: 'Call the landlord',
  callShort: 'Call',
  save: 'Save this room',
  savedRemove: 'Saved. Remove from saved',
  removeSaved: 'Remove from saved',
  savedToast: 'Saved. Find it under Saved rooms.',
  removedToast: 'Removed from saved rooms',
  copyLink: 'Copy link',
  linkCopied: 'Link copied',
  report: 'Report this listing',
  taken: 'Is this room already taken?',
  needScript: 'Turn on JavaScript to contact the landlord.',
} as const;

export const CONTACT = {
  callTitle: 'Call the landlord',
  callHint: 'On a phone this starts the call.',
  copyNumber: 'Copy number',
  copied: 'Copied',
  close: 'Close',
  cancel: 'Cancel',
  limitTitle: 'Too many requests',
  limitNumbers:
    'You have asked for several numbers in a short time. Please wait a while before trying again.',
  limitSends:
    'You have sent several requests in a short time. Please wait a while before trying again.',
  failed: 'That did not work. Check your connection and try again.',
  gone: 'This room is no longer listed.',
} as const;

export const REPORT = {
  title: 'Report this listing',
  body: 'No account needed. We review every report within 48 hours.',
  detailsLabel: 'Details (optional)',
  send: 'Send report',
  sent: 'Report sent. Thank you.',
  reasons: [
    { value: 'suspected_scam', label: 'Looks like a scam' },
    { value: 'already_rented', label: 'Already rented' },
    { value: 'wrong_information', label: 'Wrong information or photos' },
    { value: 'asked_to_pay_before_viewing', label: 'Asked me to pay before viewing' },
    { value: 'other', label: 'Something else' },
  ],
} as const;

export const FLAG = {
  title: 'Is this room already taken?',
  body: 'A flag from you counts once. At 3 flags our team checks whether the room is taken.',
  send: 'Flag as taken',
  sent: 'Flag recorded. Thank you.',
  again: 'You already flagged this room.',
} as const;

export const SAVED = {
  title: 'Saved rooms',
  emptyLede:
    'Use the bookmark on any room to keep it here and compare it with others side by side.',
  browse: 'Browse rooms',
  savedSuffix: ' saved on this device.',
  compareHint: ' Compare them below before you contact anyone.',
  compare: 'Compare',
  compareLabel: 'Comparison of saved rooms',
  firstFour: 'Comparing the first four saved rooms.',
  needScript: 'Turn on JavaScript to see the rooms you saved.',
  rows: {
    detail: 'Detail',
    rent: 'Rent per month',
    deposit: 'Deposit',
    verification: 'Verification',
    confirmed: 'Confirmed',
    available: 'Available',
    terms: 'Landlord accepts',
    included: 'Included',
    noTerms: 'Nothing stated',
  },
} as const;

/** An area page is offered to search engines from this many rooms. */
export const AREA_INDEX_MIN_ROOMS = 3;
