import { zodResolver } from '@hookform/resolvers/zod';
import { SIGN_IN } from '@rayza/content';
import { Button, Callout, Checkbox, TextField } from '@rayza/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router';
import { authApi } from '../../lib/api';
import { hasCode, problemText } from '../../lib/problem';
import { SESSION_KEY } from '../../lib/query-client';
import { authState } from './return-to';
import { signInSchema, type SignInValues } from './schemas';

function failure(error: unknown): string {
  if (hasCode(error, 'INVALID_CREDENTIALS', 'VALIDATION_FAILED')) return SIGN_IN.wrong;
  if (hasCode(error, 'FEATURE_UNAVAILABLE', 'SERVICE_UNAVAILABLE')) return SIGN_IN.unavailable;
  return problemText(error);
}

export function SignInForm() {
  const client = useQueryClient();
  const navigate = useNavigate();
  const state = authState(useLocation().state);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(signInSchema),
    defaultValues: { identifier: state.identifier ?? '', password: '', keepSignedIn: true },
  });

  // The sign-in page sends a signed-in visitor on to where they were going.
  const signIn = useMutation({
    mutationFn: (values: SignInValues) => authApi.login(values),
    onSuccess: (account) => {
      for (const key of ['listings', 'properties', 'stats', 'verifications']) {
        client.removeQueries({ queryKey: [key] });
      }
      client.setQueryData(SESSION_KEY, account);
    },
    onError: (error, values) => {
      if (hasCode(error, 'EMAIL_NOT_VERIFIED')) {
        void navigate('/verify-email', { state: { identifier: values.identifier } });
      }
    },
  });

  const message =
    errors.identifier?.message ??
    errors.password?.message ??
    (signIn.error && !hasCode(signIn.error, 'EMAIL_NOT_VERIFIED') ? failure(signIn.error) : null);

  return (
    <form noValidate onSubmit={handleSubmit((values) => signIn.mutate(values))}>
      {message ? <Callout tone="bad">{message}</Callout> : null}
      <TextField label={SIGN_IN.identifier} autoComplete="username" {...register('identifier')} />
      <TextField
        label={SIGN_IN.password}
        type="password"
        autoComplete="current-password"
        {...register('password')}
      />
      <Checkbox label={SIGN_IN.keep} {...register('keepSignedIn')} />
      <Button type="submit" variant="primary" block disabled={signIn.isPending}>
        {SIGN_IN.submit}
      </Button>
      <div className="lk">
        <a href="/forgot-password">{SIGN_IN.forgot}</a>
        <a href="/register">{SIGN_IN.create}</a>
      </div>
    </form>
  );
}
