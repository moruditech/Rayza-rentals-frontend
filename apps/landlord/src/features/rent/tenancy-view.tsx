import type { Payment, Tenancy } from '@rayza/api-client';
import { RECEIPT, RENT } from '@rayza/content';
import { Button, buttonClass, Icon, Modal, Panel, useToast } from '@rayza/ui';
import { dayText, formatRand, monthText } from '@rayza/utils';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { landlordApi } from '../../lib/api';
import { problemText } from '../../lib/problem';
import { PaymentDialog } from './payment-dialog';
import { downloadPdf, receiptPdf } from './receipt-pdf';
import { reminderUrl } from './reminder';
import { TenantForm } from './tenant-form';

/** Rand with cents only when there are cents. */
const money = (cents: number) =>
  cents % 100 === 0
    ? formatRand(cents)
    : `${formatRand(Math.floor(cents / 100) * 100)}.${String(cents % 100).padStart(2, '0')}`;

export function TenancyView({
  tenancy,
  room,
  landlord,
}: {
  tenancy: Tenancy;
  room: string;
  landlord: string;
}) {
  const client = useQueryClient();
  const toast = useToast();
  const [dialog, setDialog] = useState<'payment' | 'tenant' | 'movedOut' | null>(null);
  const [editing, setEditing] = useState<Payment | null>(null);

  const movedOut = useMutation({
    mutationFn: () => landlordApi.movedOut(tenancy.listingId),
    onSuccess: () => {
      client.setQueryData(['tenancy', tenancy.listingId], { tenancy: null });
      client.invalidateQueries({ queryKey: ['rent'] });
      toast(RENT.removed);
    },
    onError: (error) => {
      setDialog(null);
      toast(problemText(error), 'bad');
    },
  });

  const receipt = (payment: Payment) =>
    downloadPdf(
      receiptPdf({
        title: RECEIPT.title,
        rows: [
          [RECEIPT.number, payment.receiptNumber],
          [RECEIPT.landlord, landlord],
          [RECEIPT.tenant, tenancy.name],
          [RECEIPT.room, room],
          [RECEIPT.month, monthText(payment.month)],
          [RECEIPT.amount, money(payment.amountCents)],
          [RECEIPT.date, dayText(payment.paidOn)],
          [RECEIPT.method, RENT.methods[payment.method]],
        ],
        footer: RECEIPT.footer,
      }),
      `receipt-${payment.receiptNumber}.pdf`,
    );

  return (
    <>
      <Panel title={tenancy.name}>
        <div className="rent-b">
          <p className={`rent-state is-${tenancy.state}`}>{RENT.states[tenancy.state]}</p>
          <p>
            <b>{monthText(tenancy.month)}</b>
            <br />
            {RENT.due(dayText(tenancy.dueDate))}
            {tenancy.state === 'paid' ? null : (
              <>
                <br />
                {RENT.owing(money(tenancy.balanceCents))}
              </>
            )}
          </p>
          <div className="rent-acts">
            <Button variant="primary" onClick={() => setDialog('payment')}>
              {RENT.record}
            </Button>
            {tenancy.state === 'paid' ? null : (
              <a
                className={buttonClass()}
                href={reminderUrl(tenancy, landlord)}
                target="_blank"
                rel="noreferrer"
              >
                <Icon name="chat" size={20} /> {RENT.remind}
              </a>
            )}
            <Button onClick={() => setDialog('tenant')}>{RENT.editTenant}</Button>
            <Button variant="danger" onClick={() => setDialog('movedOut')}>
              {RENT.movedOut}
            </Button>
          </div>
        </div>
      </Panel>
      <Panel title={RENT.payments} count={tenancy.payments.length}>
        {tenancy.payments.length === 0 ? (
          <p className="rent-b">{RENT.noPayments}</p>
        ) : (
          <ul className="pays">
            {tenancy.payments.map((payment) => (
              <li key={payment.id}>
                <div>
                  <b>
                    {money(payment.amountCents)} · {monthText(payment.month)}
                  </b>
                  <span>
                    {dayText(payment.paidOn)} · {RENT.methods[payment.method]} ·{' '}
                    {payment.receiptNumber}
                  </span>
                </div>
                <div className="pay-acts">
                  <Button size="xs" onClick={() => setEditing(payment)}>
                    {RENT.edit}
                  </Button>
                  <Button size="xs" onClick={() => receipt(payment)}>
                    {RENT.receipt}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
      {dialog === 'payment' ? (
        <PaymentDialog tenancy={tenancy} onClose={() => setDialog(null)} />
      ) : null}
      {editing ? (
        <PaymentDialog tenancy={tenancy} payment={editing} onClose={() => setEditing(null)} />
      ) : null}
      {dialog === 'tenant' ? (
        <Modal title={RENT.editTenant} onClose={() => setDialog(null)}>
          <TenantForm
            listingId={tenancy.listingId}
            rentCents={tenancy.rentCents}
            tenancy={tenancy}
            onDone={() => setDialog(null)}
          />
        </Modal>
      ) : null}
      {dialog === 'movedOut' ? (
        <Modal title={RENT.movedOutTitle} onClose={() => setDialog(null)}>
          <p>{RENT.movedOutBody}</p>
          <div className="acts">
            <Button onClick={() => setDialog(null)}>{RENT.cancel}</Button>
            <Button variant="danger" disabled={movedOut.isPending} onClick={() => movedOut.mutate()}>
              {RENT.movedOutOk}
            </Button>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
