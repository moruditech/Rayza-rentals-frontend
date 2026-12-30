export const SITE_NAV = [
  { href: '/', label: 'Rooms' },
  { href: '/safety', label: 'Safety guide' },
  { href: '/about', label: 'About' },
] as const;

/** New. Goes to the landlord website, where landlords sign in or register. */
export const LANDLORD_LINK = 'Landlords';

export const MASTHEAD = {
  titleLines: ['Rooms to rent', 'in Witbank'],
  dekAfterCount:
    ', each confirmed available within the last 14 days. Free for tenants, no account needed.',
  legendTitle: 'What the badges mean',
  visited: 'Our staff have seen the room in person.',
  documents: 'We checked the landlord’s ID and proof of ownership or control.',
  confirmedTerm: 'Confirmed 2 days ago',
  confirmed: 'The landlord told us the room is still free on that day.',
} as const;

export const FOOTER = {
  about:
    'Verified rooms to rent in Witbank (eMalahleni). We advertise and check landlords. We are not a party to any lease and never handle rent or deposits.',
  operator: 'Rayza Rentals Platform is operated by LekkerQ (Pty) Ltd.',
  /** New. */
  notAdvice: 'Content on this website is general information, not legal advice.',
  columns: [
    {
      title: 'Rooms',
      links: [
        { href: '/', label: 'Browse rooms' },
        { href: '/saved', label: 'Saved rooms' },
        { href: '/safety', label: 'Safety guide' },
      ],
    },
    {
      title: 'Company',
      links: [
        { href: '/about', label: 'About' },
        { href: '/terms', label: 'Terms of use' },
        { href: '/privacy', label: 'Privacy notice' },
        { href: '/popia', label: 'POPIA terms' },
      ],
    },
  ],
} as const;
