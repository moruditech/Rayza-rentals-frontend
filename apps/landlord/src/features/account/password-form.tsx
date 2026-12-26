import { useState } from 'react';
import { PasswordFields } from './password-fields';

/** A new form after each change, so no password stays on screen. */
export function PasswordForm() {
  const [round, setRound] = useState(0);
  return <PasswordFields key={round} onChanged={() => setRound(round + 1)} />;
}
