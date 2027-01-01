import { zodResolver } from '@hookform/resolvers/zod';
import { ACCEPT_INVITE, ADMIN_SIGN_IN } from '@rayza/content';
import { Button, Callout, isStrongPassword, PasswordRules, TextField } from '@rayza/ui';
import { useMutation } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { adminApi } from '../../lib/api';
import { hasCode, problemText } from '../../lib/problem';
import { z } from 'zod';

const schema = z.object({
  password: z.string().refine(isStrongPassword, ACCEPT_INVITE.weak),
});

export function AcceptForm({ token }: { token: string }) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { password: '' } });
  const password = useWatch({ control, name: 'password' });
  const save = useMutation({
    mutationFn: (values: z.infer<typeof schema>) => adminApi.acceptInvite({ token, ...values }),
  });

  if (save.isSuccess) {
    return (
      <>
        <Callout>{ACCEPT_INVITE.done}</Callout>
        <div className="lk lk-tap">
          <a href="/login">{ADMIN_SIGN_IN.submit}</a>
        </div>
      </>
    );
  }

  const failed = save.error
    ? hasCode(save.error, 'LINK_INVALID')
      ? ACCEPT_INVITE.badLink
      : hasCode(save.error, 'VALIDATION_FAILED')
        ? ACCEPT_INVITE.weak
        : problemText(save.error)
    : null;

  return (
    <form noValidate onSubmit={handleSubmit((values) => save.mutate(values))}>
      <h2>{ACCEPT_INVITE.title}</h2>
      {failed ? <Callout tone="bad">{failed}</Callout> : null}
      <TextField
        label={ACCEPT_INVITE.password}
        type="password"
        autoComplete="new-password"
        below={<PasswordRules password={password} />}
        error={errors.password?.message}
        {...register('password')}
      />
      <Button type="submit" variant="primary" block disabled={save.isPending}>
        {ACCEPT_INVITE.save}
      </Button>
    </form>
  );
}
