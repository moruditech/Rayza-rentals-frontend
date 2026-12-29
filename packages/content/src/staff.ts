/** Staff accounts, roles and accounts made for landlords. */
export const STAFF_ROLE_LABELS = {
  super_admin: 'Super admin',
  reviewer: 'Reviewer',
  field_agent: 'Field agent',
} as const;

export const STAFF_STATUS_LABELS = {
  invited: 'Invited',
  active: 'Active',
  disabled: 'Disabled',
} as const;

export const TEAM = {
  title: 'Team',
  add: 'Add staff',
  name: 'Full name',
  email: 'Email',
  role: 'Role',
  submit: 'Send invitation',
  heads: ['Name', 'Email', 'Role', 'Status', ''],
  resend: 'Resend invitation',
  disable: 'Disable',
  enable: 'Enable',
  disableBody: 'They are signed out at once.',
  invited: 'Invitation sent.',
  roleChanged: 'Role changed.',
  disabled: 'Account disabled.',
  enabled: 'Account enabled.',
  badName: 'Enter their full name.',
  badEmail: 'Enter a valid email address.',
  emailTaken: 'That email address already has an account.',
} as const;

export const ADD_LANDLORD = {
  title: 'Add a landlord',
  name: 'Full name',
  email: 'Email',
  mobile: 'Mobile',
  whatsApp: 'WhatsApp, if different',
  submit: 'Create account',
  done: 'Account created. Invitation sent.',
  resend: 'Resend invitation',
  resent: 'Invitation sent.',
  invited: 'Invited',
  badName: 'Enter their full name.',
  badEmail: 'Enter a valid email address.',
  badMobile: 'Enter a South African mobile number.',
  emailTaken: 'That email address already has an account.',
  mobileTaken: 'That mobile number already has an account.',
  remove: 'Delete',
  removeTitle: 'Delete this account?',
  removeBody: 'It was never confirmed. The email address and numbers can then be used again.',
  removed: 'Account deleted.',
  alreadyConfirmed: 'This account is now confirmed, so it was not deleted.',
} as const;

export const ACCEPT_INVITE = {
  title: 'Set your password',
  lede: 'Your account stays closed until you do.',
  password: 'Password',
  save: 'Confirm account',
  done: 'Account confirmed. Sign in.',
  badLink: 'This link has expired or was already used. Ask the Rayza team for a new one.',
  weak: 'Choose a stronger password.',
  terms: 'You must accept the terms and privacy notice.',
} as const;
