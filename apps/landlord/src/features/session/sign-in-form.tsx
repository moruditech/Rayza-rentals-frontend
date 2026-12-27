import { zodResolver } from '@hookform/resolvers/zod';
import { SIGN_IN, TWO_STEP } from '@rayza/content';
import type { Account } from '@rayza/api-client';
import { Button, Callout, Checkbox, CodeForm, TextField, useToast } from '@rayza/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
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
  if (hasCode(error, 'INVALID_CODE')) return TWO_STEP.wrongCode;
  if (hasCode(error, 'UNAUTHENTICATED')) return TWO_STEP.expired;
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

  const toast = useToast();
  const [challenge, setChallenge] = useState<string | null>(null);

  // The sign-in page sends a signed-in visitor on to where they were going.
  function enter(account: Account) {
    for (const key of ['listings', 'properties', 'stats', 'verifications']) {
      client.removeQueries({ queryKey: [key] });
    }
    client.setQueryData(SESSION_KEY, account);
  }

  const signIn = useMutation({
    mutationFn: (values: SignInValues) => authApi.login(values),
    onSuccess: (reply) => {
      if ('challenge' in reply) setChallenge(reply.challenge);
      else enter(reply);
    },
    onError: (error, values) => {
      if (hasCode(error, 'EMAIL_NOT_VERIFIED')) {
        void navigate('/verify-email', { state: { identifier: values.identifier } });
      }
    },
  });
  const verify = useMutation({
    mutationFn: ({ held, code }: { held: string; code: string }) => authApi.loginCode(held, code),
    onSuccess: enter,
    onError: (error) => {
      // The code can no longer be used: back to the password.
      if (hasCode(error, 'UNAUTHENTICATED')) setChallenge(null);
    },
  });
  const resend = useMutation({
    mutationFn: (held: string) => authApi.loginResend(held),
    onSuccess: () => toast(TWO_STEP.sent),
    onError: (error) => {
      if (hasCode(error, 'UNAUTHENTICATED')) setChallenge(null);
    },
  });

  if (challenge) {
    const error = verify.error ?? resend.error;
    return (
      <CodeForm
        submitLabel={TWO_STEP.verify}
        pending={verify.isPending || resend.isPending}
        error={error ? failure(error) : null}
        onSubmit={(code) => {
          resend.reset();
          verify.mutate({ held: challenge, code });
        }}
        onResend={() => {
          verify.reset();
          resend.mutate(challenge);
        }}
      />
    );
  }

  const earlier = signIn.error ?? verify.error ?? resend.error;
  const message =
    errors.identifier?.message ??
    errors.password?.message ??
    (earlier && !hasCode(earlier, 'EMAIL_NOT_VERIFIED') ? failure(earlier) : null);

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => {
        verify.reset();
        resend.reset();
        signIn.mutate(values);
      })}
    >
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
