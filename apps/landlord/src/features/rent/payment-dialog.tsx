import { zodResolver } from '@hookform/resolvers/zod';
import type { Payment, PaymentKind, Tenancy } from '@rayza/api-client';
import { RENT } from '@rayza/content';
import { Button, Modal, MoneyField, SelectField, TextField } from '@rayza/ui';
import { sastDate } from '@rayza/utils';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { landlordApi } from '../../lib/api';
import { paymentSchema, toCents, type PaymentValues } from './schemas';
import { useRentChange } from './use-rent-change';

export function PaymentDialog({
  tenancy,
  payment,
  kind: wanted = 'rent',
  onClose,
}: {
  tenancy: Tenancy;
  /** Set when correcting a recorded payment. */
  payment?: Payment;
  /** For a new payment. */
  kind?: PaymentKind;
  onClose: () => void;
}) {
  const kind = payment?.kind ?? wanted;
  const owed =
    kind === 'deposit'
      ? Math.max(0, tenancy.depositCents - tenancy.depositPaidCents)
      : tenancy.balanceCents;
  const [deleting, setDeleting] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      month: payment?.month ?? (kind === 'deposit' ? sastDate().slice(0, 7) : tenancy.month),
      amount: String((payment?.amountCents ?? (owed || tenancy.rentCents)) / 100),
      paidOn: payment?.paidOn ?? sastDate(),
      method: payment?.method ?? ('cash' as const),
    },
  });

  const save = useRentChange(
    tenancy.listingId,
    (values: PaymentValues) => {
      const body = {
        kind,
        // A deposit is not for a month. The day it was paid stands in for one.
        month: kind === 'deposit' ? values.paidOn.slice(0, 7) : values.month,
        amountCents: toCents(values.amount) ?? 0,
        paidOn: values.paidOn,
        method: values.method,
      };
      return payment
        ? landlordApi.editPayment(tenancy.listingId, tenancy.tenantId, payment.id, body)
        : landlordApi.addPayment(tenancy.listingId, tenancy.tenantId, body);
    },
    payment ? RENT.paymentUpdated : RENT.paymentSaved,
    onClose,
  );

  const remove = useRentChange(
    tenancy.listingId,
    (id: string) => landlordApi.deletePayment(tenancy.listingId, tenancy.tenantId, id),
    RENT.paymentDeleted,
    onClose,
  );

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
    <Modal
      title={payment ? RENT.editPayment : kind === 'deposit' ? RENT.depositPayment : RENT.record}
      onClose={onClose}
    >
      <form noValidate onSubmit={handleSubmit((values) => save.mutate(values))}>
        {kind === 'rent' ? (
          <TextField
            label={RENT.month}
            type="month"
            error={errors.month?.message}
            {...register('month')}
          />
        ) : null}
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
