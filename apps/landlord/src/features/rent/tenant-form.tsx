import { zodResolver } from '@hookform/resolvers/zod';
import type { Tenancy } from '@rayza/api-client';
import { RENT } from '@rayza/content';
import { Button, MoneyField, TextField } from '@rayza/ui';
import { sastDate } from '@rayza/utils';
import { useForm } from 'react-hook-form';
import { landlordApi } from '../../lib/api';
import { toMobile } from '../session/mobile';
import { tenantSchema, toCents, type TenantValues } from './schemas';
import { useRentChange } from './use-rent-change';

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
      opening: tenancy?.openingCents ? String(tenancy.openingCents / 100) : '',
      deposit: tenancy?.depositCents ? String(tenancy.depositCents / 100) : '',
    },
  });

  const save = useRentChange(
    listingId,
    (values: TenantValues) => {
      const body = {
        name: values.name.trim(),
        mobile: toMobile(values.mobile) ?? values.mobile,
        rentCents: toCents(values.rent) ?? 0,
        dueDay: Number(values.dueDay),
        moveInDate: values.moveInDate,
        openingCents: toCents(values.opening) ?? 0,
        depositCents: toCents(values.deposit) ?? 0,
      };
      return tenancy
        ? landlordApi.editTenant(listingId, tenancy.tenantId, body)
        : landlordApi.addTenant(listingId, body);
    },
    tenancy ? RENT.tenantSaved : RENT.added,
    onDone,
  );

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
      <MoneyField label={RENT.opening} error={errors.opening?.message} {...register('opening')} />
      <MoneyField
        label={RENT.depositRequired}
        error={errors.deposit?.message}
        {...register('deposit')}
      />
      <Button type="submit" variant="primary" disabled={save.isPending}>
        {RENT.saveTenant}
      </Button>
    </form>
  );
}
