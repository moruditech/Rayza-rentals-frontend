import { zodResolver } from '@hookform/resolvers/zod';
import { ADMIN_BLOCKLIST } from '@rayza/content';
import { Button, Callout, SelectField, TextField } from '@rayza/ui';
import { useForm } from 'react-hook-form';
import { adminApi } from '../../lib/api';
import { hasCode } from '../../lib/problem';
import { actionProblem, useAction } from '../review/use-action';
import { blocklistSchema, type BlocklistValues } from './blocklist-schema';

export function BlocklistForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(blocklistSchema),
    defaultValues: { type: 'mobile', value: '', reason: '' } as BlocklistValues,
  });
  const add = useAction(
    async (values: BlocklistValues) => {
      await adminApi.addToBlocklist(values);
      reset();
    },
    () => ADMIN_BLOCKLIST.added,
    (error) =>
      hasCode(error, 'VALIDATION_FAILED') ? ADMIN_BLOCKLIST.refused : actionProblem(error),
  );
  const invalid = errors.value?.message ?? errors.reason?.message;

  return (
    <div className="set">
      <h2>{ADMIN_BLOCKLIST.add}</h2>
      <form noValidate onSubmit={handleSubmit((values) => add.mutate(values))}>
        {invalid ? <Callout tone="bad">{invalid}</Callout> : null}
        <SelectField label={ADMIN_BLOCKLIST.type} {...register('type')}>
          {ADMIN_BLOCKLIST.types.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </SelectField>
        <TextField label={ADMIN_BLOCKLIST.value} autoComplete="off" {...register('value')} />
        <TextField label={ADMIN_BLOCKLIST.reason} autoComplete="off" {...register('reason')} />
        <p className="hint">{ADMIN_BLOCKLIST.hint}</p>
        <Button type="submit" variant="primary" disabled={add.isPending}>
          {ADMIN_BLOCKLIST.submit}
        </Button>
      </form>
    </div>
  );
}
