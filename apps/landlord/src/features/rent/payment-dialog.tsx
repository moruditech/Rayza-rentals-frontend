import { zodResolver } from '@hookform/resolvers/zod';
import type { Tenancy } from '@rayza/api-client';
import { RENT } from '@rayza/content';
import { Button, Modal, MoneyField, SelectField, TextField, useToast } from '@rayza/ui';
import { sastDate } from '@rayza/utils';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { landlordApi } from '../../lib/api';
import { problemText } from '../../lib/problem';
import { paymentSchema, toCents, type PaymentValues } from './schemas';

export function PaymentDialog({ tenancy, onClose }: { tenancy: Tenancy; onClose: () => void }) {
  const client = useQueryClient();
  const toast = useToast();
  const owedThisMonth = tenancy.state === 'late' ? tenancy.rentCents : tenancy.balanceCents;
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      month: tenancy.month,
      amount: String((owedThisMonth || tenancy.rentCents) / 100),
      paidOn: sastDate(),
      method: 'cash' as const,
    },
  });

  const save = useMutation({
    mutationFn: (values: PaymentValues) =>
      landlordApi.addPayment(tenancy.listingId, {
        month: values.month,
        amountCents: toCents(values.amount) ?? 0,
        paidOn: values.paidOn,
        method: values.method,
      }),
    onSuccess: (reply) => {
      client.setQueryData(['tenancy', tenancy.listingId], reply);
      client.invalidateQueries({ queryKey: ['rent'] });
      toast(RENT.paymentSaved);
      onClose();
    },
    onError: (error) => toast(problemText(error), 'bad'),
  });

  return (
    <Modal title={RENT.record} onClose={onClose}>
      <form noValidate onSubmit={handleSubmit((values) => save.mutate(values))}>
        <TextField
          label={RENT.month}
          type="month"
          error={errors.month?.message}
          {...register('month')}
        />
        <MoneyField label={RENT.amount} error={errors.amount?.message} {...register('amount')} />
        <TextField
          label={RENT.paidOn}
          type="date"
          error={errors.paidOn?.message}
          {...register('paidOn')}
        />
        <SelectField label={RENT.method} {...register('method')}>
          <option value="cash">{RENT.methods.cash}</option>
          <option value="eft">{RENT.methods.eft}</option>
        </SelectField>
        <div className="acts">
          <Button onClick={onClose}>{RENT.cancel}</Button>
          <Button type="submit" variant="primary" disabled={save.isPending}>
            {RENT.savePayment}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
