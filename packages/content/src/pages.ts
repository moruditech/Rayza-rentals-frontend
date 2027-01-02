/** Wording of the fixed pages. Layout follows the tenant prototype. */
export interface DocPageContent {
  title: string;
  lede: string;
  sections: readonly { heading: string; text: string }[];
}

/** The company details shown on the legal pages. Change them here only. */
export const COMPANY = {
  name: 'LekkerQ (Pty) Ltd',
  registration: '2026/119208/07',
  address: '46 Langkloof, Witbank, 1046',
  email: 'nelsonmohlala617@gmail.com',
  informationOfficer: 'Kgotatso Nelson Mohlala',
  updated: '30 December 2026',
} as const;

const identity = `Rayza Rentals is operated by ${COMPANY.name}, registration number ${COMPANY.registration}, ${COMPANY.address}. Email: ${COMPANY.email}.`;

export const ABOUT: DocPageContent = {
  title: 'About Rayza Rentals',
  lede: 'We publish verified rooms to rent in Witbank (eMalahleni), so you can find a safe place without paying an agent.',
  sections: [
    {
      heading: 'Why we exist',
      text: 'Finding a room often means fake adverts, rooms that are already taken and people asking for money up front. We check landlords and keep listings current so you waste less time and money.',
    },
    {
      heading: 'Free for tenants',
      text: 'Search is free and needs no account. You contact landlords directly by WhatsApp or phone.',
    },
    {
      heading: 'Checked landlords',
      text: 'A listing is published only after we review the landlord’s ID and proof of ownership or control. A “visited” badge means our staff have also seen the room in person.',
    },
    {
      heading: 'Always fresh',
      text: 'Landlords must confirm availability every 14 days or their listing disappears. The date next to each room tells you when it was last confirmed.',
    },
    {
      heading: 'Light on data',
      text: 'Pages and photos are small, so you spend less mobile data.',
    },
    {
      heading: 'What we are not',
      text: 'We advertise and verify. We are not an estate agent or a party to your lease, and we never handle rent or deposits.',
    },
    { heading: 'Contact us', text: identity },
  ],
};

export const TERMS: DocPageContent = {
  title: 'Terms of use',
  lede: `These terms apply when you use Rayza Rentals. By using the site or creating a landlord account, you accept them. Last updated ${COMPANY.updated}.`,
  sections: [
    { heading: 'Who we are', text: identity },
    {
      heading: 'What we do',
      text: 'We advertise rooms to rent and check landlords. We are not a party to any lease, we do not act as your agent, and we do not arrange viewings or negotiate.',
    },
    {
      heading: 'No payments',
      text: 'The platform does not take rent, deposits or fees in this version. Never pay anyone who claims to collect money for Rayza Rentals.',
    },
    {
      heading: 'What the badges mean',
      text: 'A badge shows what we checked on the date we checked it. It is not a guarantee of a landlord’s conduct or of a room’s condition. View the room and agree the terms yourself before you pay.',
    },
    {
      heading: 'Landlord accounts',
      text: 'You must be 18 or older, give true details, keep your password private and tell us if someone else has used your account.',
    },
    {
      heading: 'Listings',
      text: 'You may advertise only rooms you own or are authorised to let. Details, prices and photos must be true and yours to use. Confirm availability every 14 days and mark a room as rented once it is taken.',
    },
    {
      heading: 'Not allowed',
      text: 'No false or misleading adverts, no asking for money before a viewing, no unfair discrimination, no misuse of another person’s information, and no attempts to copy, attack or overload the platform.',
    },
    {
      heading: 'Moderation',
      text: 'We may refuse, hide or remove a listing, or suspend an account, if these terms or the law may have been broken. We tell the landlord the reason. You can ask us to reconsider by email.',
    },
    {
      heading: 'Content',
      text: 'Landlords keep ownership of their photos and text, and allow us to show them on the platform and in shared links while the listing is live.',
    },
    {
      heading: 'Not legal advice',
      text: 'Nothing on this website, including the safety guide, is legal advice. It is general information only. If you need legal advice, speak to a qualified legal practitioner.',
    },
    {
      heading: 'Availability and liability',
      text: 'We work to keep the platform correct and online but cannot promise it always will be. As far as the law allows, we are not liable for loss arising from dealings between tenants and landlords. Nothing here limits rights you have under the Consumer Protection Act or other law.',
    },
    {
      heading: 'Changes and law',
      text: 'We may update these terms and will change the date above. South African law applies.',
    },
  ],
};

export const PRIVACY: DocPageContent = {
  title: 'Privacy notice',
  lede: `What personal information we collect, why, and how we look after it. Last updated ${COMPANY.updated}.`,
  sections: [
    { heading: 'Who is responsible', text: identity },
    {
      heading: 'Tenants',
      text: 'You do not register. We count listing views and Call or WhatsApp taps using a pseudonymised visitor code, not your name. These records are deleted after 90 days; totals that identify no one may be kept. Saved rooms stay on your device.',
    },
    {
      heading: 'Rent receipts',
      text: 'Each receipt has a code. Anyone who has the code can check the amount, month, date paid, method, room, landlord’s name and the tenant’s initials. After the tenant moves out or the room is deleted, this record is kept for 12 months and then deleted. Deleting the landlord’s account deletes it.',
    },
    {
      heading: 'Waiting list and room alerts',
      text: 'If you ask to be emailed about a room or an area, we first send one email to confirm the address, and delete it after 2 days if you do not confirm. A waiting list address is kept for up to 90 days and an area alert for up to 6 months. Every later email has a link to unsubscribe. The landlord sees only how many people are waiting.',
    },
    {
      heading: 'Rent tracker',
      text: 'A landlord may record a tenant’s name, cellphone number, rent, move-in date and payments, to keep track of rent and issue receipts. Only that landlord can see them in the service, and they are stored encrypted. The landlord decides what to record and must have a lawful reason to do so; we process it for the landlord. The record is deleted when the landlord marks the tenant as moved out, or deletes the room or their account. Tenants can ask the landlord or us about their information.',
    },
    {
      heading: 'Reports',
      text: 'If you report a listing, we keep the reason and any details you type. We do not ask for your name. Do not include other people’s personal information unless it is needed.',
    },
    {
      heading: 'Landlords',
      text: 'We collect your name, mobile and WhatsApp numbers, email address, password, room addresses, listings, photos and verification documents (ID and proof of ownership or control). If you contact us for help, we keep your message. Our team can create an account for you at your request, using your name, email and numbers. It stays closed until you set a password, and is deleted after 30 days if you do not.',
    },
    {
      heading: 'Why we use it',
      text: 'To create and protect accounts, verify landlords, publish listings, send service emails, prevent fraud and meet legal duties. We do this to provide the service you asked for, because of our legitimate interest in preventing fraud, and where the law requires it.',
    },
    {
      heading: 'What is required',
      text: 'Landlord details and documents are needed for verification. Without them we cannot publish your room.',
    },
    {
      heading: 'Who sees it',
      text: 'Tenants see your name and listing, and your number only after they tap Call or WhatsApp. Only our administrators can see your documents and street address. We do not sell personal information.',
    },
    {
      heading: 'Service providers',
      text: 'Companies that host our websites, database and files and send our emails process information for us. Some are outside South Africa. We may transfer information there only as POPIA allows.',
    },
    {
      heading: 'Security',
      text: 'Landlord contact details, addresses and documents, tenant records, waiting list and alert emails are encrypted, passwords are stored only in scrambled form, and access is limited. Internet addresses are used to limit abuse and protect accounts.',
    },
    {
      heading: 'How long',
      text: 'Verification documents are deleted within 30 days of a decision. Visit statistics are deleted after 90 days. Contact requests are deleted 90 days after they are closed and never kept longer than a year. Resolved reports are deleted after a year, and our record of staff and account actions after two years. Photos of a removed room are deleted after 30 days; a fingerprint of each is kept to detect reuse. Other account information is kept while you have an account, unless the law requires longer.',
    },
    {
      heading: 'Backups',
      text: 'We keep encrypted daily backups of the database for 30 days, so deleted information stays in them for up to 30 days. If we restore a backup, accounts deleted since it was made are deleted again. A copy of room photos is kept separately and removed 30 days after a photo is deleted.',
    },
    {
      heading: 'Cookies and storage',
      text: 'We use only what the site needs to work: a sign-in cookie for landlords and storage on your device for saved rooms. We use no advertising cookies.',
    },
    {
      heading: 'Your choices',
      text: 'Landlords can delete their data from the account page. See the POPIA terms for all your rights and how to complain.',
    },
  ],
};

export const POPIA: DocPageContent = {
  title: 'POPIA terms',
  lede: `Your rights under the Protection of Personal Information Act 4 of 2013, and how to use them. Last updated ${COMPANY.updated}.`,
  sections: [
    {
      heading: 'Responsible party',
      text: `${COMPANY.name}, registration number ${COMPANY.registration}, ${COMPANY.address}.`,
    },
    {
      heading: 'Information Officer',
      text: `${COMPANY.informationOfficer}. Email: ${COMPANY.email}.`,
    },
    {
      heading: 'How we process',
      text: 'We collect only what we need, use it for the purposes in our privacy notice, keep it accurate and secure, and do not keep it longer than needed.',
    },
    {
      heading: 'Tenant records',
      text: 'When a landlord records a tenant in the rent tracker, the landlord is the responsible party and we act as operator under section 21. Tell the tenant that you keep the record, and mark them as moved out when you no longer need it.',
    },
    {
      heading: 'Consent',
      text: 'Where we rely on your consent, you may withdraw it at any time. This does not affect what was done before, or processing that the law allows without consent.',
    },
    {
      heading: 'Your rights',
      text: 'You may ask whether we hold information about you, get access to it, have it corrected or deleted, and object to its processing on reasonable grounds. You may object to direct marketing at any time.',
    },
    {
      heading: 'How to make a request',
      text: 'Email the Information Officer with your name, contact details and request. We may check your identity first. We will answer within a reasonable time and tell you if the law stops us from doing what you asked.',
    },
    {
      heading: 'Security incidents',
      text: 'If your information is accessed or taken without permission, we will tell the Information Regulator and you, as POPIA requires.',
    },
    {
      heading: 'Complaints',
      text: 'Please contact us first. You may also complain to the Information Regulator (South Africa) at POPIAComplaints@inforegulator.org.za or through inforegulator.org.za.',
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
  viewHeading: 'When you view a room',
  view: [
    'Go in daylight and take someone with you, or tell someone where you will be',
    'Check the door, lock, water, electricity and toilet',
    'Ask who else lives there and what the house rules are',
    'Make sure the person showing the room may let it',
  ],
  paying: 'Before you pay',
  payingText:
    'Ask for a written lease with the rent, deposit, notice period and what is included. Get a receipt for every payment. Take dated photos when you move in. By law, your deposit must be kept in an interest-bearing account.',
  signsHeading: 'Warning signs',
  signs: [
    'Rent far below the area average',
    'Pressure to pay today',
    'A landlord who is “abroad” or cannot meet',
    'Refusing to let you view the room',
    'Asking for your bank PIN, password or a one-time code',
  ],
  reportHeading: 'Report problems',
  report:
    'Use Report on any listing. We review every report within 48 hours and can suspend listings and landlords.',
  scamHeading: 'If you have been scammed',
  scam: 'Call your bank at once and ask them to stop or trace the payment. Open a fraud case at a police station (SAPS) and keep the case number, messages and proof of payment. Then report the listing to us.',
  notHeading: 'What we do not do',
  not: 'We do not arrange viewings, negotiate, sign leases or hold money. Rayza Rentals is an advertiser and verifier only.',
} as const;
