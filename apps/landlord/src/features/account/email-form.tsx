import { EMAIL_CHANGE } from '@rayza/content';
import { Button, Callout, TextField } from '@rayza/ui';
import { useMutation } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { landlordApi } from '../../lib/api';
import { hasCode, problemText, refusedFields } from '../../lib/problem';

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function EmailForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const change = useMutation({
    mutationFn: (body: { email: string; password: string }) => landlordApi.changeEmail(body),
    onSuccess: () => {
      setEmail('');
      setPassword('');
    },
    onError: (error) => {
      if (hasCode(error, 'CONFLICT')) setErrors({ email: EMAIL_CHANGE.taken });
      else if (refusedFields(error, ['password']).length > 0) {
        setErrors({ password: EMAIL_CHANGE.wrongPassword });
      } else if (refusedFields(error, ['email']).length > 0) {
        setErrors({ email: EMAIL_CHANGE.badEmail });
      }
    },
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    const next = {
      email: EMAIL.test(email.trim()) ? undefined : EMAIL_CHANGE.badEmail,
      password: password === '' ? EMAIL_CHANGE.needPassword : undefined,
    };
    setErrors(next);
    if (!next.email && !next.password) change.mutate({ email: email.trim(), password });
  }

  const failed =
    change.error &&
    !hasCode(change.error, 'CONFLICT') &&
    refusedFields(change.error, ['email', 'password']).length === 0
      ? problemText(change.error)
      : null;

  return (
    <form noValidate onSubmit={submit}>
      {failed ? <Callout tone="bad">{failed}</Callout> : null}
      {change.isSuccess ? <Callout>{EMAIL_CHANGE.sent(change.variables.email)}</Callout> : null}
      <TextField
        label={EMAIL_CHANGE.newEmail}
        type="email"
        autoComplete="off"
        error={errors.email}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <TextField
        label={EMAIL_CHANGE.password}
        type="password"
        autoComplete="current-password"
        error={errors.password}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <Button type="submit" disabled={change.isPending}>
        {EMAIL_CHANGE.change}
      </Button>
    </form>
  );
}
