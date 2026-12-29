import { PASSWORD_RULES } from '@rayza/content';

export type PasswordRule = keyof typeof PASSWORD_RULES;

const COMMON = ['password', 'password12!', 'p@ssw0rd', 'welcome12!', 'qwerty123!', 'abc12345!'];

/** The same rules as the prototype. The API checks again, including leaked passwords. */
export function passwordChecks(password: string): Record<PasswordRule, boolean> {
  return {
    length: password.length >= 8 && password.length <= 64,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
    digits: (password.match(/\d/g) ?? []).length >= 2,
    uncommon: password.length > 0 && !COMMON.includes(password.toLowerCase()),
  };
}

export function isStrongPassword(password: string): boolean {
  return Object.values(passwordChecks(password)).every(Boolean);
}

export function PasswordRules({ password }: { password: string }) {
  const checks = passwordChecks(password);
  return (
    <ul className="pw">
      {(Object.keys(PASSWORD_RULES) as PasswordRule[]).map((rule) => (
        <li key={rule} className={checks[rule] ? 'ok' : undefined}>
          {PASSWORD_RULES[rule]}
        </li>
      ))}
    </ul>
  );
}
