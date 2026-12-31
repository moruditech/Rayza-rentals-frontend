import type { Account } from '@rayza/api-client';
import { ACCOUNT, EMAIL_CHANGE, MY_ACCOUNT } from '@rayza/content';
import { Button, Callout, isStrongPassword, PasswordRules, TextField, useToast } from '@rayza/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { adminApi } from '../../lib/api';
import { hasCode, problemText, refusedFields } from '../../lib/problem';
import { SESSION_KEY } from '../../lib/query-client';

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function NameForm({ account }: { account: Account }) {
  const client = useQueryClient();
  const toast = useToast();
  const [name, setName] = useState(account.fullName);
  const [error, setError] = useState<string>();
  const save = useMutation({
    mutationFn: (fullName: string) => adminApi.updateProfile({ fullName }),
    onSuccess: (next) => {
      client.setQueryData(SESSION_KEY, next);
      toast(MY_ACCOUNT.saved);
    },
    onError: (failure) => toast(problemText(failure), 'bad'),
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    const value = name.trim();
    const ok = value.length >= 2 && value.length <= 100;
    setError(ok ? undefined : MY_ACCOUNT.badName);
    if (ok) save.mutate(value);
  }

  return (
    <form noValidate onSubmit={submit}>
      <TextField
        label={MY_ACCOUNT.fullName}
        autoComplete="name"
        error={error}
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <Button type="submit" variant="primary" disabled={save.isPending}>
        {MY_ACCOUNT.save}
      </Button>
    </form>
  );
}

export function EmailForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const change = useMutation({
    mutationFn: (body: { email: string; password: string }) => adminApi.changeOwnEmail(body),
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

export function PasswordForm() {
  const toast = useToast();
  const [current, setCurrent] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ current?: string; password?: string }>({});
  const change = useMutation({
    mutationFn: () => adminApi.changePassword({ currentPassword: current, password }),
    onSuccess: () => {
      setCurrent('');
      setPassword('');
      toast(ACCOUNT.passwordChanged);
    },
    onError: (error) => {
      if (refusedFields(error, ['currentPassword']).length > 0) {
        setErrors({ current: ACCOUNT.wrongPassword });
      } else if (refusedFields(error, ['password']).length > 0) {
        setErrors({ password: ACCOUNT.errors.weak });
      } else toast(problemText(error), 'bad');
    },
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    const next = {
      current: current === '' ? ACCOUNT.errors.current : undefined,
      password: isStrongPassword(password) ? undefined : ACCOUNT.errors.weak,
    };
    setErrors(next);
    if (!next.current && !next.password) change.mutate();
  }

  return (
    <form noValidate onSubmit={submit}>
      <TextField
        label={ACCOUNT.currentPassword}
        type="password"
        autoComplete="current-password"
        error={errors.current}
        value={current}
        onChange={(event) => setCurrent(event.target.value)}
      />
      <TextField
        label={ACCOUNT.newPassword}
        type="password"
        autoComplete="new-password"
        below={<PasswordRules password={password} />}
        error={errors.password}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <Button type="submit" disabled={change.isPending}>
        {ACCOUNT.changePassword}
      </Button>
    </form>
  );
}
