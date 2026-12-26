import { zodResolver } from '@hookform/resolvers/zod';
import { REGISTER } from '@rayza/content';
import { Button, Callout, Checkbox, TextField } from '@rayza/ui';
import { useMutation } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { authApi } from '../../lib/api';
import { hasCode, problemText, refusedFields } from '../../lib/problem';
import { PasswordRules } from './password-rules';
import { registerBody } from './register-body';
import { clearDraft, readDraft, saveDraft } from './register-draft';
import { registerSchema, type RegisterValues } from './schemas';

const API_FIELDS = [
  'fullName',
  'mobile',
  'whatsappNumber',
  'email',
  'password',
  'acceptTerms',
] as const;

export function RegisterForm() {
  const navigate = useNavigate();
  const created = useRef(false);
  const {
    register,
    handleSubmit,
    control,
    getValues,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(registerSchema), defaultValues: readDraft() });
  const [password, differentWhatsApp] = useWatch({
    control,
    name: ['password', 'differentWhatsApp'],
  });

  const create = useMutation({
    mutationFn: (values: RegisterValues) => authApi.register(registerBody(values)),
    onSuccess: (_reply, values) => {
      created.current = true;
      clearDraft();
      const email = values.email.trim();
      void navigate('/verify-email', { state: { identifier: email } });
    },
    onError: (error) => {
      for (const field of refusedFields(error, API_FIELDS)) {
        setError(field, { message: REGISTER.errors[field] }, { shouldFocus: true });
      }
    },
  });

  useEffect(
    () => () => {
      if (!created.current) saveDraft(getValues());
    },
    [getValues],
  );

  const failed =
    create.error && refusedFields(create.error, API_FIELDS).length === 0
      ? hasCode(create.error, 'FEATURE_UNAVAILABLE', 'SERVICE_UNAVAILABLE')
        ? REGISTER.unavailable
        : problemText(create.error)
      : null;

  return (
    <form noValidate onSubmit={handleSubmit((values) => create.mutate(values))}>
      {failed ? <Callout tone="bad">{failed}</Callout> : null}
      <TextField
        label={REGISTER.fullName}
        autoComplete="name"
        error={errors.fullName?.message}
        {...register('fullName')}
      />
      <TextField
        label={REGISTER.mobile}
        type="tel"
        inputMode="tel"
        placeholder={REGISTER.mobilePlaceholder}
        hint={REGISTER.mobileHint}
        error={errors.mobile?.message}
        {...register('mobile')}
      />
      <Checkbox label={REGISTER.differentWhatsApp} {...register('differentWhatsApp')} />
      {differentWhatsApp ? (
        <TextField
          label={REGISTER.whatsApp}
          type="tel"
          inputMode="tel"
          error={errors.whatsappNumber?.message}
          {...register('whatsappNumber')}
        />
      ) : null}
      <TextField
        label={REGISTER.email}
        type="email"
        inputMode="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <TextField
        label={REGISTER.password}
        type="password"
        autoComplete="new-password"
        below={<PasswordRules password={password} />}
        error={errors.password?.message}
        {...register('password')}
      />
      <Checkbox
        label={
          <>
            {REGISTER.consentStart} <a href="/terms">{REGISTER.consentTerms}</a>{' '}
            {REGISTER.consentAnd} <a href="/privacy">{REGISTER.consentPrivacy}</a>
          </>
        }
        error={errors.acceptTerms?.message}
        {...register('acceptTerms')}
      />
      <Button type="submit" variant="primary" block disabled={create.isPending}>
        {REGISTER.submit}
      </Button>
      <div className="lk">
        <a href="/login">{REGISTER.signIn}</a>
      </div>
    </form>
  );
}
