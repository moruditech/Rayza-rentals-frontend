import { zodResolver } from '@hookform/resolvers/zod';
import { STAFF_ROLE_LABELS, TEAM } from '@rayza/content';
import { Button, SelectField, TextField } from '@rayza/ui';
import { useForm } from 'react-hook-form';
import { adminApi } from '../../lib/api';
import { takenProblem } from '../../lib/problem';
import { actionProblem, useAction } from '../review/use-action';
import { inviteSchema, type InviteValues } from './schema';

export function InviteForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(inviteSchema),
    defaultValues: { fullName: '', email: '', role: 'field_agent' } as InviteValues,
  });
  const invite = useAction(
    async (values: InviteValues) => {
      await adminApi.inviteStaff(values);
      reset();
    },
    () => TEAM.invited,
    (error) =>
      takenProblem(error, { email: TEAM.emailTaken, mobile: TEAM.emailTaken }) ??
      actionProblem(error),
  );

  return (
    <div className="pn">
      <div className="set">
        <h2>{TEAM.add}</h2>
        <form noValidate onSubmit={handleSubmit((values) => invite.mutate(values))}>
          <TextField
            label={TEAM.name}
            autoComplete="off"
            error={errors.fullName?.message}
            {...register('fullName')}
          />
          <TextField
            label={TEAM.email}
            type="email"
            autoComplete="off"
            error={errors.email?.message}
            {...register('email')}
          />
          <SelectField label={TEAM.role} {...register('role')}>
            {Object.entries(STAFF_ROLE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </SelectField>
          <Button type="submit" variant="primary" disabled={invite.isPending}>
            {TEAM.submit}
          </Button>
        </form>
      </div>
    </div>
  );
}
