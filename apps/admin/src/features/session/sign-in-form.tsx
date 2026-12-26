import { zodResolver } from '@hookform/resolvers/zod';
import { ADMIN_SIGN_IN } from '@rayza/content';
import { Button, Callout, TextField } from '@rayza/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { adminApi } from '../../lib/api';
import { hasCode, problemText } from '../../lib/problem';
import { SESSION_KEY } from '../../lib/query-client';
import { signInSchema, type SignInValues } from './sign-in-schema';

function failure(error: unknown): string {
  if (hasCode(error, 'INVALID_CREDENTIALS')) return ADMIN_SIGN_IN.wrong;
  if (hasCode(error, 'INVALID_CODE')) return ADMIN_SIGN_IN.wrongCode;
  return problemText(error);
}

export function SignInForm({ onSignedIn }: { onSignedIn: () => void }) {
  const client = useQueryClient();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '', code: '' },
  });

  // Two calls behind one button: the password, then the code.
  const signIn = useMutation({
    mutationFn: async ({ email, password, code }: SignInValues) => {
      await adminApi.login({ email, password });
      await adminApi.totp(code);
      return adminApi.account();
    },
    onSuccess: (account) => {
      client.setQueryData(SESSION_KEY, account);
      onSignedIn();
    },
  });
  const invalid = errors.email?.message ?? errors.password?.message ?? errors.code?.message;
  const message = invalid ?? (signIn.error ? failure(signIn.error) : null);

  return (
    <form noValidate onSubmit={handleSubmit((values) => signIn.mutate(values))}>
      {message ? <Callout tone="bad">{message}</Callout> : null}
      <TextField
        label={ADMIN_SIGN_IN.email}
        type="email"
        autoComplete="username"
        aria-invalid={errors.email ? true : undefined}
        {...register('email')}
      />
      <TextField
        label={ADMIN_SIGN_IN.password}
        type="password"
        autoComplete="current-password"
        {...register('password')}
      />
      <TextField
        label={ADMIN_SIGN_IN.code}
        inputMode="numeric"
        maxLength={6}
        autoComplete="one-time-code"
        {...register('code')}
      />
      <Button type="submit" variant="primary" block disabled={signIn.isPending}>
        {ADMIN_SIGN_IN.submit}
      </Button>
    </form>
  );
}
