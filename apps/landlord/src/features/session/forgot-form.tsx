import { zodResolver } from '@hookform/resolvers/zod';
import { PASSWORD_RESET } from '@rayza/content';
import { Button, Callout, TextField } from '@rayza/ui';
import { useForm } from 'react-hook-form';
import { problemText } from '../../lib/problem';
import { forgotSchema, type ForgotValues } from './schemas';

export function ForgotForm({
  onSend,
  pending,
  error,
}: {
  onSend: (values: ForgotValues) => void;
  pending: boolean;
  error: unknown;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(forgotSchema), defaultValues: { identifier: '' } });

  return (
    <form noValidate onSubmit={handleSubmit(onSend)}>
      {error ? <Callout tone="bad">{problemText(error)}</Callout> : null}
      <TextField
        label={PASSWORD_RESET.identifier}
        autoComplete="username"
        error={errors.identifier?.message}
        {...register('identifier')}
      />
      <Button type="submit" variant="primary" block disabled={pending}>
        {PASSWORD_RESET.send}
      </Button>
      <div className="lk">
        <a href="/contact-admin">{PASSWORD_RESET.lostEmail}</a>
        <a href="/login">{PASSWORD_RESET.back}</a>
      </div>
    </form>
  );
}
