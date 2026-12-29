import { zodResolver } from '@hookform/resolvers/zod';
import { ADD_LANDLORD } from '@rayza/content';
import { Button, TextField } from '@rayza/ui';
import { useForm } from 'react-hook-form';
import { adminApi } from '../../lib/api';
import { takenProblem } from '../../lib/problem';
import { actionProblem, useAction } from '../review/use-action';
import { addLandlordSchema, type AddLandlordValues } from './add-schema';

export function AddLandlord() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(addLandlordSchema),
    defaultValues: { fullName: '', email: '', mobile: '', whatsappNumber: '' },
  });
  const create = useAction(
    async ({ whatsappNumber, ...values }: AddLandlordValues) => {
      await adminApi.createLandlord(whatsappNumber.trim() ? { ...values, whatsappNumber } : values);
      reset();
    },
    () => ADD_LANDLORD.done,
    (error) =>
      takenProblem(error, { email: ADD_LANDLORD.emailTaken, mobile: ADD_LANDLORD.mobileTaken }) ??
      actionProblem(error),
  );

  return (
    <div className="pn">
      <div className="set">
        <h2>{ADD_LANDLORD.title}</h2>
        <form noValidate onSubmit={handleSubmit((values) => create.mutate(values))}>
          <TextField
            label={ADD_LANDLORD.name}
            autoComplete="off"
            error={errors.fullName?.message}
            {...register('fullName')}
          />
          <TextField
            label={ADD_LANDLORD.email}
            type="email"
            autoComplete="off"
            error={errors.email?.message}
            {...register('email')}
          />
          <TextField
            label={ADD_LANDLORD.mobile}
            type="tel"
            autoComplete="off"
            error={errors.mobile?.message}
            {...register('mobile')}
          />
          <TextField
            label={ADD_LANDLORD.whatsApp}
            type="tel"
            autoComplete="off"
            error={errors.whatsappNumber?.message}
            {...register('whatsappNumber')}
          />
          <Button type="submit" variant="primary" disabled={create.isPending}>
            {ADD_LANDLORD.submit}
          </Button>
        </form>
      </div>
    </div>
  );
}
