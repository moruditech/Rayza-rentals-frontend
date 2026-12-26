/** Wording of the fixed pages, copied from the tenant prototype. */
export interface DocPageContent {
  title: string;
  lede: string;
  sections: readonly { heading: string; text: string }[];
}

export const ABOUT: DocPageContent = {
  title: 'About Rayza Rentals',
  lede: 'We publish verified rooms to rent in Witbank (eMalahleni), so you can find a safe place without paying an agent.',
  sections: [
    {
      heading: 'Free to use',
      text: 'Search is free and needs no account. You contact landlords directly by WhatsApp or phone.',
    },
    {
      heading: 'Always fresh',
      text: 'Landlords must confirm availability every 14 days or their listing disappears. The date next to each room tells you when it was last confirmed.',
    },
    {
      heading: 'Light on data',
      text: 'Pages and photos are small, so you spend less mobile data.',
    },
  ],
};

export const TERMS: DocPageContent = {
  title: 'Terms of use',
  lede: 'Plain-language summary for the Rayza Rentals Platform. Full text follows legal review.',
  sections: [
    {
      heading: 'Advertiser only',
      text: 'Rayza Rentals, operated by LekkerQ (Pty) Ltd, advertises rooms and checks landlords. It is not a party to any lease.',
    },
    {
      heading: 'No payments',
      text: 'The platform does not take rent, deposits or fees in version 1.',
    },
  ],
};

export const PRIVACY: DocPageContent = {
  title: 'Privacy notice',
  lede: 'Plain-language summary for the Rayza Rentals Platform. Full notice follows legal review.',
  sections: [
    {
      heading: 'Tenants',
      text: 'You do not register. We store only anonymous, pseudonymised visit statistics for 90 days.',
    },
    {
      heading: 'Landlords',
      text: 'We keep landlord names, numbers, emails and documents encrypted. Documents are deleted within 30 days of a decision.',
    },
    {
      heading: 'Your rights under POPIA',
      text: 'Landlords can ask us to delete their personal data at any time.',
    },
  ],
};

export const SAFETY_GUIDE = {
  title: 'Stay safe when renting',
  lede: 'Most listings are honest. These habits protect you from the ones that are not.',
  payHeading: 'Never pay before you view',
  pay: 'Do not send a deposit, booking fee or any money before you have seen the room and met the landlord in person.',
  badgeHeading: 'Check the badge',
  documents: 'We reviewed the landlord’s ID and proof of ownership or control.',
  visited: 'Our staff have seen the room in person.',
  signsHeading: 'Warning signs',
  signs: [
    'Rent far below the area average',
    'Pressure to pay today',
    'A landlord who is “abroad” or cannot meet',
    'Refusing to let you view the room',
  ],
  reportHeading: 'Report problems',
  report:
    'Use Report on any listing. We review every report within 48 hours and can suspend listings and landlords.',
  notHeading: 'What we do not do',
  not: 'We do not arrange viewings, negotiate, sign leases or hold money. Rayza Rentals is an advertiser and verifier only.',
} as const;
