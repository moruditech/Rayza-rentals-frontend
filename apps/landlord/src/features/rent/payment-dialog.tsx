import { zodResolver } from '@hookform/resolvers/zod';
import type { Payment, Tenancy } from '@rayza/api-client';
import { RENT } from '@rayza/content';
import { Button, Modal, MoneyField, SelectField, TextField, useToast } from '@rayza/ui';
import { sastDate } from '@rayza/utils';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { landlordApi } from '../../lib/api';
import { problemText } from '../../lib/problem';
import { paymentSchema, toCents, type PaymentValues } from './schemas';

export function PaymentDialog({
  tenancy,
  payment,
  onClose,
}: {
  tenancy: Tenancy;
  /** Set when correcting a recorded payment. */
  payment?: Payment;
  onClose: () => void;
}) {
  const client = useQueryClient();
  const toast = useToast();
  const owedThisMonth = tenancy.state === 'late' ? tenancy.rentCents : tenancy.balanceCents;
  const [deleting, setDeleting] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      month: payment?.month ?? tenancy.month,
      amount: String((payment?.amountCents ?? (owedThisMonth || tenancy.rentCents)) / 100),
      paidOn: payment?.paidOn ?? sastDate(),
      method: payment?.method ?? ('cash' as const),
    },
  });

  const done = (reply: { tenancy: Tenancy | null }, message: string) => {
    client.setQueryData(['tenancy', tenancy.listingId], reply);
    client.invalidateQueries({ queryKey: ['rent'] });
    toast(message);
    onClose();
  };

  const save = useMutation({
    mutationFn: (values: PaymentValues) => {
      const body = {
        month: values.month,
        amountCents: toCents(values.amount) ?? 0,
        paidOn: values.paidOn,
        method: values.method,
      };
      return payment
        ? landlordApi.editPayment(tenancy.listingId, payment.id, body)
        : landlordApi.addPayment(tenancy.listingId, body);
    },
    onSuccess: (reply) => done(reply, payment ? RENT.paymentUpdated : RENT.paymentSaved),
    onError: (error) => toast(problemText(error), 'bad'),
  });

  const remove = useMutation({
    mutationFn: (id: string) => landlordApi.deletePayment(tenancy.listingId, id),
    onSuccess: (reply) => done(reply, RENT.paymentDeleted),
    onError: (error) => toast(problemText(error), 'bad'),
  });

  if (payment && deleting) {
    return (
      <Modal title={RENT.deletePaymentTitle} onClose={() => setDeleting(false)}>
        <div className="acts">
          <Button onClick={() => setDeleting(false)}>{RENT.cancel}</Button>
          <Button
            variant="danger"
            disabled={remove.isPending}
            onClick={() => remove.mutate(payment.id)}
          >
            {RENT.deleteOk}
          </Button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal title={payment ? RENT.editPayment : RENT.record} onClose={onClose}>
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
        {payment ? (
          <div className="pay-delete">
            <Button variant="danger" onClick={() => setDeleting(true)}>
              {RENT.deletePayment}
            </Button>
          </div>
        ) : null}
      </form>
    </Modal>
  );
}
