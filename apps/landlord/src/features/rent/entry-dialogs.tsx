import type { Tenancy } from '@rayza/api-client';
import { RENT } from '@rayza/content';
import { Button, Modal, MoneyField, SelectField, TextField } from '@rayza/ui';
import { sastDate } from '@rayza/utils';
import { useState, type FormEvent } from 'react';
import { landlordApi } from '../../lib/api';
import { toCents } from './schemas';
import { useRentChange } from './use-rent-change';

/** An extra amount for a month, or a reduction such as for a part month. */
export function ChargeDialog({ tenancy, onClose }: { tenancy: Tenancy; onClose: () => void }) {
  const [kind, setKind] = useState<'charge' | 'reduction'>('charge');
  const [month, setMonth] = useState(sastDate().slice(0, 7));
  const [amount, setAmount] = useState('');
  const [label, setLabel] = useState('');
  const [errors, setErrors] = useState<{ month?: string; amount?: string; label?: string }>({});
  const save = useRentChange(
    tenancy.listingId,
    (amountCents: number) =>
      landlordApi.addCharge(tenancy.listingId, tenancy.tenantId, {
        month,
        amountCents,
        label: label.trim(),
      }),
    RENT.saved,
    onClose,
  );

  function submit(event: FormEvent) {
    event.preventDefault();
    const cents = toCents(amount);
    const next = {
      month: /^\d{4}-(0[1-9]|1[0-2])$/.test(month) ? undefined : RENT.errors.month,
      amount: cents === null ? RENT.errors.amount : undefined,
      label: label.trim().length < 2 ? RENT.errors.label : undefined,
    };
    setErrors(next);
    if (cents !== null && !next.month && !next.label) {
      save.mutate(kind === 'charge' ? cents : -cents);
    }
  }

  return (
    <Modal title={RENT.addCharge} onClose={onClose}>
      <form noValidate onSubmit={submit}>
        <SelectField
          label={RENT.chargeKind}
          value={kind}
          onChange={(event) => setKind(event.target.value as 'charge' | 'reduction')}
        >
          <option value="charge">{RENT.chargeKinds.charge}</option>
          <option value="reduction">{RENT.chargeKinds.reduction}</option>
        </SelectField>
        <TextField
          label={RENT.chargeLabel}
          maxLength={60}
          error={errors.label}
          value={label}
          onChange={(event) => setLabel(event.target.value)}
        />
        <TextField
          label={RENT.month}
          type="month"
          error={errors.month}
          value={month}
          onChange={(event) => setMonth(event.target.value)}
        />
        <MoneyField
          label={RENT.amount}
          error={errors.amount}
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
        />
        <div className="acts">
          <Button onClick={onClose}>{RENT.cancel}</Button>
          <Button type="submit" variant="primary" disabled={save.isPending}>
            {RENT.save}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

/** Deposit money used for damage or arrears, or paid back. */
export function DepositOutDialog({ tenancy, onClose }: { tenancy: Tenancy; onClose: () => void }) {
  const [kind, setKind] = useState<'deduction' | 'refund'>('refund');
  const [date, setDate] = useState(sastDate());
  const [amount, setAmount] = useState(String(tenancy.depositHeldCents / 100));
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<{ date?: string; amount?: string }>({});
  const save = useRentChange(
    tenancy.listingId,
    (amountCents: number) =>
      landlordApi.addDepositOut(tenancy.listingId, tenancy.tenantId, {
        kind,
        amountCents,
        date,
        note: note.trim(),
      }),
    RENT.saved,
    onClose,
  );

  function submit(event: FormEvent) {
    event.preventDefault();
    const cents = toCents(amount);
    const next = {
      date: !date ? RENT.errors.date : date > sastDate() ? RENT.errors.future : undefined,
      amount:
        cents === null
          ? RENT.errors.amount
          : cents > tenancy.depositHeldCents
            ? RENT.tooMuch
            : undefined,
    };
    setErrors(next);
    if (cents !== null && !next.date && !next.amount) save.mutate(cents);
  }

  return (
    <Modal title={RENT.depositOut} onClose={onClose}>
      <form noValidate onSubmit={submit}>
        <SelectField
          label={RENT.depositOutKind}
          value={kind}
          onChange={(event) => setKind(event.target.value as 'deduction' | 'refund')}
        >
          <option value="refund">{RENT.depositOutKinds.refund}</option>
          <option value="deduction">{RENT.depositOutKinds.deduction}</option>
        </SelectField>
        <MoneyField
          label={RENT.amount}
          error={errors.amount}
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
        />
        <TextField
          label={RENT.date}
          type="date"
          error={errors.date}
          value={date}
          onChange={(event) => setDate(event.target.value)}
        />
        <TextField
          label={RENT.note}
          maxLength={100}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
        <div className="acts">
          <Button onClick={onClose}>{RENT.cancel}</Button>
          <Button type="submit" variant="primary" disabled={save.isPending}>
            {RENT.save}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
