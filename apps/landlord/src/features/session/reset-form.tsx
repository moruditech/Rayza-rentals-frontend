import { zodResolver } from '@hookform/resolvers/zod';
import { PASSWORD_RESET } from '@rayza/content';
import { Button, Callout, TextField } from '@rayza/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { authApi } from '../../lib/api';
import { hasCode, problemText, refusedFields } from '../../lib/problem';
import { SESSION_KEY } from '../../lib/query-client';
import { PasswordRules } from './password-rules';
import { newPasswordSchema, type NewPasswordValues } from './schemas';

export function ResetForm({ token }: { token: string }) {
  const client = useQueryClient();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(newPasswordSchema), defaultValues: { password: '' } });
  const password = useWatch({ control, name: 'password' });

  const save = useMutation({
    mutationFn: (values: NewPasswordValues) => authApi.resetPassword({ token, ...values }),
    onSuccess: () => {
      // The API ends every session, including one open here.
      client.setQueryData(SESSION_KEY, null);
      void navigate('/login', { replace: true, state: { flash: PASSWORD_RESET.changed } });
    },
    onError: (error) => {
      if (refusedFields(error, ['password']).length > 0) {
        setError('password', { message: PASSWORD_RESET.weak });
      }
    },
  });

  const expired = hasCode(save.error, 'LINK_INVALID');
  const failed =
    save.error && refusedFields(save.error, ['password']).length === 0
      ? expired
        ? PASSWORD_RESET.badLink
        : problemText(save.error)
      : null;

  return (
    <form noValidate onSubmit={handleSubmit((values) => save.mutate(values))}>
      {failed ? <Callout tone="bad">{failed}</Callout> : null}
      <TextField
        label={PASSWORD_RESET.newPassword}
        type="password"
        autoComplete="new-password"
        below={<PasswordRules password={password} />}
        error={errors.password?.message}
        {...register('password')}
      />
      <Button type="submit" variant="primary" block disabled={save.isPending}>
        {PASSWORD_RESET.save}
      </Button>
      {expired ? (
        <div className="lk">
          <a href="/forgot-password">{PASSWORD_RESET.newLink}</a>
        </div>
      ) : null}
    </form>
  );
}
