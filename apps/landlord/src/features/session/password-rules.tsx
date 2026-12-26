import { PASSWORD_RULES } from '@rayza/content';
import { passwordChecks, type PasswordRule } from './password';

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
