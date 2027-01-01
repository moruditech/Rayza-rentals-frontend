import { zodResolver } from '@hookform/resolvers/zod';
import { ADMIN_SIGN_IN, MY_ACCOUNT, TWO_STEP } from '@rayza/content';
import { Button, Callout, CodeForm, TextField, useToast } from '@rayza/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { adminApi } from '../../lib/api';
import { hasCode, problemText } from '../../lib/problem';
import { SESSION_KEY } from '../../lib/query-client';
import { signInSchema, type SignInValues } from './sign-in-schema';

function failure(error: unknown): string {
  if (hasCode(error, 'INVALID_CREDENTIALS')) return ADMIN_SIGN_IN.wrong;
  if (hasCode(error, 'INVALID_CODE')) return TWO_STEP.wrongCode;
  if (hasCode(error, 'UNAUTHENTICATED')) return TWO_STEP.expired;
  if (hasCode(error, 'FEATURE_UNAVAILABLE', 'SERVICE_UNAVAILABLE')) return TWO_STEP.notSent;
  return problemText(error);
}

export function SignInForm({ onSignedIn }: { onSignedIn: () => void }) {
  const client = useQueryClient();
  const toast = useToast();
  const [challenge, setChallenge] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });

  async function enter() {
    client.setQueryData(SESSION_KEY, await adminApi.account());
    onSignedIn();
  }

  const signIn = useMutation({
    mutationFn: (values: SignInValues) => adminApi.login(values),
    onSuccess: async (reply) => {
      if (reply.challenge) setChallenge(reply.challenge);
      else await enter();
    },
  });
  const verify = useMutation({
    mutationFn: ({ held, code }: { held: string; code: string }) => adminApi.loginCode(held, code),
    onSuccess: enter,
    onError: (error) => {
      // The code can no longer be used: back to the password.
      if (hasCode(error, 'UNAUTHENTICATED')) setChallenge(null);
    },
  });
  const resend = useMutation({
    mutationFn: (held: string) => adminApi.loginResend(held),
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

  const invalid = errors.email?.message ?? errors.password?.message;
  const earlier = signIn.error ?? verify.error ?? resend.error;
  const message = invalid ?? (earlier ? failure(earlier) : null);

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
      <Button type="submit" variant="primary" block disabled={signIn.isPending}>
        {ADMIN_SIGN_IN.submit}
      </Button>
      <div className="lk lk-tap">
        <a href="/forgot-password">{MY_ACCOUNT.forgot}</a>
      </div>
    </form>
  );
}
