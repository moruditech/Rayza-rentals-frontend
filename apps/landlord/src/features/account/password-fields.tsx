import { zodResolver } from '@hookform/resolvers/zod';
import { ACCOUNT } from '@rayza/content';
import { Button, Callout, TextField, useToast } from '@rayza/ui';
import { useMutation } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { landlordApi } from '../../lib/api';
import { problemText, refusedFields } from '../../lib/problem';
import { PasswordRules } from '../session/password-rules';
import { passwordSchema, type PasswordValues } from './schemas';

const FIELDS = ['currentPassword', 'password'] as const;
const EMPTY = { currentPassword: '', password: '' };

export function PasswordFields({ onChanged }: { onChanged: () => void }) {
  const toast = useToast();
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(passwordSchema), defaultValues: EMPTY });
  const password = useWatch({ control, name: 'password' });

  const change = useMutation({
    mutationFn: (values: PasswordValues) => landlordApi.changePassword(values),
    onSuccess: () => {
      toast(ACCOUNT.passwordChanged);
      onChanged();
    },
    onError: (error) => {
      for (const field of refusedFields(error, FIELDS)) {
        setError(field, {
          message: field === 'password' ? ACCOUNT.errors.weak : ACCOUNT.wrongPassword,
        });
      }
    },
  });

  const failed =
    change.error && refusedFields(change.error, FIELDS).length === 0
      ? problemText(change.error)
      : null;

  return (
    <form noValidate onSubmit={handleSubmit((values) => change.mutate(values))}>
      {failed ? <Callout tone="bad">{failed}</Callout> : null}
      <TextField
        label={ACCOUNT.currentPassword}
        type="password"
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...register('currentPassword')}
      />
      <TextField
        label={ACCOUNT.newPassword}
        type="password"
        autoComplete="new-password"
        below={<PasswordRules password={password} />}
        error={errors.password?.message}
        {...register('password')}
      />
      <Button type="submit" disabled={change.isPending}>
        {ACCOUNT.changePassword}
      </Button>
    </form>
  );
}
