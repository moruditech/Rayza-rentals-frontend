import { zodResolver } from '@hookform/resolvers/zod';
import type { Tenancy } from '@rayza/api-client';
import { RENT } from '@rayza/content';
import { Button, MoneyField, TextField, useToast } from '@rayza/ui';
import { sastDate } from '@rayza/utils';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { landlordApi } from '../../lib/api';
import { problemText } from '../../lib/problem';
import { toMobile } from '../session/mobile';
import { tenantSchema, toCents, type TenantValues } from './schemas';

export function TenantForm({
  listingId,
  rentCents,
  tenancy,
  onDone,
}: {
  listingId: string;
  rentCents: number | null;
  /** Set when correcting the tenant who is already there. */
  tenancy?: Tenancy;
  onDone?: () => void;
}) {
  const client = useQueryClient();
  const toast = useToast();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(tenantSchema),
    defaultValues: {
      name: tenancy?.name ?? '',
      mobile: tenancy?.mobile ?? '',
      rent: rentCents === null ? '' : String(rentCents / 100),
      dueDay: String(tenancy?.dueDay ?? 1),
      moveInDate: tenancy?.moveInDate ?? sastDate(),
    },
  });

  const save = useMutation({
    mutationFn: (values: TenantValues) =>
      (tenancy ? landlordApi.editTenant : landlordApi.addTenant)(listingId, {
        name: values.name.trim(),
        mobile: toMobile(values.mobile) ?? values.mobile,
        rentCents: toCents(values.rent) ?? 0,
        dueDay: Number(values.dueDay),
        moveInDate: values.moveInDate,
      }),
    onSuccess: (reply) => {
      client.setQueryData(['tenancy', listingId], reply);
      client.invalidateQueries({ queryKey: ['rent'] });
      toast(tenancy ? RENT.tenantSaved : RENT.added);
      onDone?.();
    },
    onError: (error) => toast(problemText(error), 'bad'),
  });

  return (
    <form noValidate onSubmit={handleSubmit((values) => save.mutate(values))}>
      <TextField label={RENT.name} error={errors.name?.message} {...register('name')} />
      <TextField
        label={RENT.mobile}
        type="tel"
        error={errors.mobile?.message}
        {...register('mobile')}
      />
      <MoneyField label={RENT.rent} error={errors.rent?.message} {...register('rent')} />
      <TextField
        label={RENT.dueDay}
        inputMode="numeric"
        error={errors.dueDay?.message}
        {...register('dueDay')}
      />
      <TextField
        label={RENT.moveIn}
        type="date"
        error={errors.moveInDate?.message}
        {...register('moveInDate')}
      />
      <Button type="submit" variant="primary" disabled={save.isPending}>
        {RENT.saveTenant}
      </Button>
    </form>
  );
}
