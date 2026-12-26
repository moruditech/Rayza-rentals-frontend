/** Wording of the landlord website, copied from the landlord prototype unless marked "new". */
import type { DocPageContent } from './pages';

export const LANDLORD_NAV = {
  overview: 'Overview',
  listings: 'Listings',
  verification: 'Verification',
  account: 'Account',
  contact: 'Contact Admin',
  terms: 'Terms of use',
  privacy: 'Privacy notice',
  availability: 'Availability',
  signIn: 'Sign in',
  signOut: 'Sign out',
  session: 'Session',
} as const;

export const TIER_NAMES = {
  registered: 'Not yet verified',
  documents_checked: 'Documents checked',
  visited: 'Visited',
} as const;

export const BENEFITS = [
  { term: 'Free to list', text: 'No fees in version 1. Tenants never pay us.' },
  { term: 'Direct contact', text: 'Tenants message or call you. We never sit in the middle.' },
  {
    term: 'Always fresh',
    text: 'Confirm availability every 14 days so tenants trust your room.',
  },
] as const;

export const PASSWORD_RULES = {
  length: '8 to 64 characters',
  upper: 'An uppercase letter',
  lower: 'A lowercase letter',
  special: 'A special character',
  digits: 'Two digits',
  uncommon: 'Not a common or leaked password',
} as const;

export const SIGN_IN = {
  title: 'Sign in to your rooms',
  lede: 'Advertise your rooms for free. Tenants never need an account.',
  identifier: 'Mobile number or email',
  password: 'Password',
  keep: 'Keep me signed in',
  submit: 'Sign in',
  forgot: 'Forgot password?',
  create: 'Create account',
  missing: 'Enter your mobile number or email, and your password.',
  unavailable: 'Sign-in is unavailable right now. Please try again later.',
  /** New: the prototype accepts any details. */
  wrong: 'Those details do not match. Check them and try again.',
} as const;

export const REGISTER = {
  title: 'Create your landlord account',
  lede: 'It takes two minutes. You can start your first listing right after you confirm your email.',
  fullName: 'Full name',
  mobile: 'Mobile number',
  mobilePlaceholder: '082 123 4567',
  mobileHint: 'Shown to tenants only after they tap Call or WhatsApp.',
  differentWhatsApp: 'My WhatsApp number is different',
  whatsApp: 'WhatsApp number',
  email: 'Email address',
  password: 'Password',
  consentStart: 'I accept the',
  consentTerms: 'terms of use',
  consentAnd: 'and',
  consentPrivacy: 'privacy notice',
  submit: 'Create account',
  signIn: 'I already have an account',
  errors: {
    fullName: 'Enter your full name.',
    mobile: 'Enter a South African mobile number, for example 082 123 4567.',
    whatsappNumber: 'Enter a valid WhatsApp number.',
    email: 'Enter a valid email address.',
    password: 'Your password does not meet all the rules above.',
    acceptTerms: 'Accept the terms and the privacy notice to continue.',
  },
  /** New. */
  unavailable: 'Registration is unavailable right now. Please try again later.',
} as const;

export const VERIFY = {
  confirmTitle: 'Confirm your email',
  confirmLede: 'One more tap to activate your account.',
  confirmNoteStrong: 'Nothing has changed yet.',
  confirmNote: 'Email scanners can open links, so only the button below finishes the job.',
  confirm: 'Confirm my email',
  checkTitle: 'Check your email',
  checkLedeStart: 'We sent a confirmation link to',
  yourEmail: 'your email',
  checkLedeEnd: 'Your account activates when you confirm it.',
  resend: 'Resend email',
  resent: 'Email sent again.',
  confirmed: 'Email confirmed. You can now sign in.',
  /** New. */
  badLink: 'This link is no longer valid. Sign in to get a new one.',
} as const;

export const PASSWORD_RESET = {
  forgotTitle: 'Forgot your password?',
  forgotLede: 'Enter the email or mobile number you registered with.',
  identifier: 'Email or mobile number',
  send: 'Send reset link',
  lostEmail: 'I lost access to my email',
  back: 'Back to sign in',
  sentTitle: 'Check your email',
  sentLede:
    'If an account exists for what you entered, we sent a reset link. You always see this message.',
  resetTitle: 'Choose a new password',
  resetLede: 'Pick something you do not use anywhere else.',
  newPassword: 'New password',
  save: 'Save new password',
  weak: 'Your password does not meet all the rules.',
  changed: 'Password changed. All other sessions were ended.',
  /** New. */
  missing: 'Enter the email or mobile number you registered with.',
  badLink: 'This link is no longer valid.',
  newLink: 'Send a new reset link',
} as const;

export const AVAILABILITY = {
  title: 'Is this room still available?',
  /** Used when a room has no type. */
  room: 'Room',
  perMonth: 'per month',
  yes: 'Yes, still available',
  no: 'No, it is rented',
  note: 'This page came from an email link. Opening it records nothing. Only the buttons do.',
  confirmed: 'Thanks. Live for 14 more days.',
  rented: 'Marked as rented. Congratulations!',
  /** New. */
  badLink: 'This link is no longer valid. Sign in to update your room.',
} as const;

export const CONTACT_ADMIN = {
  lede: 'Lost access to your email? Tell us and we will check your identity before changing anything.',
  name: 'Your name',
  mobile: 'Registered mobile number',
  message: 'Message',
  messagePlaceholder: 'What happened?',
  send: 'Send request',
  sent: 'Request sent. We will contact you on that number.',
  errors: {
    name: 'Enter your name.',
    mobile: 'Enter your registered mobile number.',
    message: 'Tell us what happened.',
    /** New: the API needs at least 10 characters. */
    short: 'Write at least 10 characters.',
  },
} as const;

/** New: the prototype has no failing states. */
export const PROBLEMS = {
  server: 'Something went wrong on our side.',
  retry: 'Try again',
  requestId: 'Request ID',
  offline: 'You are offline. Changes cannot be saved until you reconnect.',
  forbidden: 'You do not have access to this.',
  notFoundTitle: 'Page not found',
  notFound: 'That page does not exist.',
  home: 'Go to my rooms',
  limited: 'Too many attempts.',
  wait: (seconds?: number): string => {
    if (seconds === undefined) return 'Please wait a while and try again.';
    const minutes = Math.ceil(seconds / 60);
    return `Please try again in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}.`;
  },
} as const;

export const LANDLORD_TERMS: DocPageContent = {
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
    {
      heading: 'Your listings',
      text: 'You are responsible for the accuracy of what you advertise. We can hide a listing or suspend an account after a report.',
    },
  ],
};

export const LANDLORD_PRIVACY: DocPageContent = {
  title: 'Privacy notice',
  lede: LANDLORD_TERMS.lede,
  sections: [
    {
      heading: 'What we keep',
      text: 'Your name, numbers, email, address and documents are encrypted. Documents are deleted within 30 days of a decision.',
    },
    {
      heading: 'Who sees it',
      text: 'Tenants see your number only after they tap Call or WhatsApp. Only administrators can see documents and your street address.',
    },
    {
      heading: 'Your rights under POPIA',
      text: 'You can ask us to delete your personal data at any time from your account page.',
    },
  ],
};
