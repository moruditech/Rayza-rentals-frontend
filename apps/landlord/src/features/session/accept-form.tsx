import { zodResolver } from '@hookform/resolvers/zod';
import { ACCEPT_INVITE, REGISTER } from '@rayza/content';
import { Button, Callout, Checkbox, TextField } from '@rayza/ui';
import { useMutation } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { z } from 'zod';
import { authApi } from '../../lib/api';
import { hasCode, problemText, refusedFields } from '../../lib/problem';
import { isStrongPassword } from './password';
import { PasswordRules } from './password-rules';

const schema = z.object({
  password: z.string().refine(isStrongPassword, ACCEPT_INVITE.weak),
  acceptTerms: z.boolean().refine((value) => value, ACCEPT_INVITE.terms),
});

export function AcceptForm({ token }: { token: string }) {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { password: '', acceptTerms: false },
  });
  const password = useWatch({ control, name: 'password' });

  const save = useMutation({
    mutationFn: (values: z.infer<typeof schema>) =>
      authApi.acceptInvite({ token, password: values.password, acceptTerms: true }),
    onSuccess: () =>
      void navigate('/login', { replace: true, state: { flash: ACCEPT_INVITE.done } }),
    onError: (error) => {
      if (refusedFields(error, ['password']).length > 0) {
        setError('password', { message: ACCEPT_INVITE.weak });
      }
    },
  });

  const failed =
    save.error && refusedFields(save.error, ['password']).length === 0
      ? hasCode(save.error, 'LINK_INVALID')
        ? ACCEPT_INVITE.badLink
        : problemText(save.error)
      : null;

  return (
    <form noValidate onSubmit={handleSubmit((values) => save.mutate(values))}>
      {failed ? <Callout tone="bad">{failed}</Callout> : null}
      <TextField
        label={ACCEPT_INVITE.password}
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
      <Button type="submit" variant="primary" block disabled={save.isPending}>
        {ACCEPT_INVITE.save}
      </Button>
    </form>
  );
}
