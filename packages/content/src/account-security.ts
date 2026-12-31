/** Changing sign-in details, on both dashboards. */
export const EMAIL_CHANGE = {
  newEmail: 'New email address',
  password: 'Password',
  change: 'Change email',
  sent: (email: string) => `Open the link sent to ${email} to finish.`,
  badEmail: 'Enter a valid email address.',
  sameEmail: 'This is already your email address.',
  taken: 'That address belongs to another account.',
  wrongPassword: 'Your password is not correct.',
  needPassword: 'Enter your password.',
  title: 'Confirm your new email',
  confirm: 'Confirm new email',
  done: 'Email changed. Sign in with the new address.',
  badLink: 'This link is no longer valid.',
  signIn: 'Back to sign in',
} as const;

export const MY_ACCOUNT = {
  title: 'My account',
  name: 'Name',
  fullName: 'Full name',
  email: 'Email',
  password: 'Password',
  save: 'Save name',
  saved: 'Saved.',
  badName: 'Enter your full name.',
  forgot: 'Forgot your password?',
  forgotTitle: 'Reset your password',
  send: 'Send reset link',
  sent: 'If an account uses that address, a reset link is on its way.',
} as const;

export const LANDLORD_SUPPORT = {
  sendReset: 'Send reset link',
  sendResetBody: 'They get a link to choose a new password.',
  resetSent: 'Reset link sent.',
  changeEmail: 'Change email',
  edit: 'Edit',
  editTitle: 'Edit landlord',
  editBody: 'The landlord is emailed the reason.',
  save: 'Save changes',
  saved: 'Saved.',
  numberTaken: 'That number belongs to another account.',
} as const;

export const STAFF_EDIT = {
  edit: 'Edit',
  title: 'Edit staff member',
  body: 'A new email must be confirmed from that inbox.',
  save: 'Save changes',
  saved: 'Saved.',
  confirmSent: 'Confirmation link sent to the new address.',
} as const;
