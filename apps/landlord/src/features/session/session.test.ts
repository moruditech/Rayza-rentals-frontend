import { describe, expect, it } from 'vitest';
import { toMobile } from './mobile';
import { isStrongPassword, passwordChecks } from './password';
import { registerBody } from './register-body';
import { returnTo } from './return-to';
import { contactAdminSchema, registerSchema, signInSchema } from './schemas';

const valid = {
  fullName: 'Thandi Mokoena',
  mobile: '082 123 4567',
  differentWhatsApp: false,
  whatsappNumber: '',
  email: 'thandi@example.com',
  password: 'Rooms#2026',
  acceptTerms: true,
};

const badFields = (result: { error?: { issues: { path: PropertyKey[] }[] } }) =>
  [...new Set((result.error?.issues ?? []).map((issue) => String(issue.path[0])))].sort();

describe('mobile numbers', () => {
  it('accepts South African mobiles in the usual forms', () => {
    expect(toMobile('082 123 4567')).toBe('+27821234567');
    expect(toMobile('27821234567')).toBe('+27821234567');
    expect(toMobile('+27 (82) 123-4567')).toBe('+27821234567');
  });
  it('refuses other numbers', () => {
    expect(toMobile('013 656 1234')).toBe(null);
    expect(toMobile('0821234')).toBe(null);
  });
});

describe('password rules', () => {
  it('needs every rule', () => {
    expect(isStrongPassword('Rooms#2026')).toBe(true);
    expect(isStrongPassword('rooms#2026')).toBe(false);
    expect(passwordChecks('Rooms#one1').digits).toBe(false);
    expect(passwordChecks('Password12!').uncommon).toBe(false);
  });
});

describe('forms', () => {
  it('accepts a full registration', () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });
  it('reports every mistake at once, including WhatsApp', () => {
    const result = registerSchema.safeParse({
      ...valid,
      fullName: '',
      differentWhatsApp: true,
      acceptTerms: false,
    });
    expect(badFields(result)).toEqual(['acceptTerms', 'fullName', 'whatsappNumber']);
  });
  it('asks for both sign-in fields', () => {
    const result = signInSchema.safeParse({ identifier: ' ', password: '', keepSignedIn: true });
    expect(badFields(result)).toEqual(['identifier', 'password']);
  });
  it('needs a message of 10 characters for the administrator', () => {
    const result = contactAdminSchema.safeParse({
      name: 'Lerato',
      mobile: '0821234567',
      message: 'help',
    });
    expect(badFields(result)).toEqual(['message']);
  });
  it('sends numbers as +27 and WhatsApp only when different', () => {
    expect(registerBody(valid).mobile).toBe('+27821234567');
    expect('whatsappNumber' in registerBody(valid)).toBe(false);
  });
});

describe('returning after sign-in', () => {
  it('goes back to a page of this site', () => {
    expect(returnTo({ from: '/listings?tab=live' })).toBe('/listings?tab=live');
  });
  it('never leaves the site or loops', () => {
    expect(returnTo({ from: '//evil.example' })).toBe('/');
    expect(returnTo({ from: 'https://evil.example' })).toBe('/');
    expect(returnTo({ from: '/login' })).toBe('/');
    expect(returnTo(null)).toBe('/');
  });
});
