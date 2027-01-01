import type { Payment, PaymentKind, Tenancy } from '@rayza/api-client';
import { RECEIPT, RENT } from '@rayza/content';
import { Button, buttonClass, Icon, Modal, Panel, useToast } from '@rayza/ui';
import { dayText, monthText, sastDate } from '@rayza/utils';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { landlordApi } from '../../lib/api';
import { env } from '../../lib/env';
import { problemText } from '../../lib/problem';
import { ChargeDialog, DepositOutDialog } from './entry-dialogs';
import { money } from './money';
import { PaymentDialog } from './payment-dialog';
import { downloadPdf, receiptPdf } from './receipt-pdf';
import { reminderUrl } from './reminder';
import { statementPdf } from './statement-pdf';
import { TenantForm } from './tenant-form';
import { useRentChange } from './use-rent-change';

type Dialog = PaymentKind | 'tenant' | 'movedOut' | 'charge' | 'depositOut';

export function TenancyView({
  tenancy,
  landlord,
  room,
}: {
  tenancy: Tenancy;
  landlord: string;
  room: string;
}) {
  const client = useQueryClient();
  const toast = useToast();
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [editing, setEditing] = useState<Payment | null>(null);
  const [saved, setSaved] = useState(false);
  const { listingId, tenantId } = tenancy;

  const movedOut = useMutation({
    mutationFn: () => landlordApi.movedOut(listingId, tenantId),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['tenancy', listingId] });
      void client.invalidateQueries({ queryKey: ['rent'] });
      toast(RENT.removed);
    },
    onError: (error) => {
      setDialog(null);
      toast(problemText(error), 'bad');
    },
  });
  const removeCharge = useRentChange(
    listingId,
    (id: string) => landlordApi.deleteCharge(listingId, tenantId, id),
    RENT.saved,
  );
  const removeEntry = useRentChange(
    listingId,
    (id: string) => landlordApi.deleteDepositOut(listingId, tenantId, id),
    RENT.saved,
  );

  const receipt = (payment: Payment) =>
    downloadPdf(
      receiptPdf({
        number: payment.receiptNumber,
        amountCents: payment.amountCents,
        tenant: tenancy.name,
        // The names the check page shows.
        landlord: payment.landlord,
        room: payment.room,
        month: monthText(payment.month),
        date: dayText(payment.paidOn),
        method: RENT.methods[payment.method],
        code: payment.code,
        siteUrl: env.VITE_SITE_URL,
        deposit: payment.kind === 'deposit',
        balanceCents: payment.balanceCents,
      }),
      `receipt-${payment.receiptNumber}.pdf`,
    );

  const statement = () =>
    downloadPdf(
      statementPdf(tenancy, room, landlord, sastDate()),
      `statement-${tenancy.name.replace(/[^\p{L}\p{N}]+/gu, '-')}.pdf`,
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
            {tenancy.creditCents > 0 ? (
              <>
                <br />
                {RENT.credit(money(tenancy.creditCents))}
              </>
            ) : null}
          </p>
          <div className="rent-acts">
            <Button variant="primary" onClick={() => setDialog('rent')}>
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

      <Panel title={RENT.statement}>
        <div className="stmt">
          <table>
            <thead>
              <tr>
                <th scope="col">{RENT.month}</th>
                <th scope="col">{RENT.charged}</th>
                <th scope="col">{RENT.paidColumn}</th>
                <th scope="col">{RENT.owingColumn}</th>
              </tr>
            </thead>
            <tbody>
              {tenancy.statement.map((row) => (
                <tr key={row.month ?? 'opening'}>
                  <th scope="row">{row.month === null ? RENT.openingRow : monthText(row.month)}</th>
                  <td>{money(row.rentCents + row.chargesCents)}</td>
                  <td>{money(row.paidCents)}</td>
                  <td>{money(row.owingCents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {tenancy.charges.length > 0 ? (
          <ul className="pays">
            {tenancy.charges.map((charge) => (
              <li key={charge.id}>
                <div>
                  <b>
                    {charge.amountCents < 0 ? '-' : ''}
                    {money(Math.abs(charge.amountCents))} · {charge.label}
                  </b>
                  <span>{monthText(charge.month)}</span>
                </div>
                <Button size="xs" onClick={() => removeCharge.mutate(charge.id)}>
                  {RENT.remove}
                </Button>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="rent-b rent-acts">
          <Button onClick={() => setDialog('charge')}>{RENT.addCharge}</Button>
          <Button onClick={statement}>{RENT.download}</Button>
        </div>
      </Panel>

      <Panel title={RENT.deposit}>
        <div className="rent-b">
          <p>
            {RENT.depositAsked}: <b>{money(tenancy.depositCents)}</b>
            <br />
            {RENT.depositPaid}: <b>{money(tenancy.depositPaidCents)}</b>
            <br />
            {RENT.depositHeld}: <b>{money(tenancy.depositHeldCents)}</b>
          </p>
          <div className="rent-acts">
            <Button onClick={() => setDialog('deposit')}>{RENT.depositPayment}</Button>
            {tenancy.depositHeldCents > 0 ? (
              <Button onClick={() => setDialog('depositOut')}>{RENT.depositOut}</Button>
            ) : null}
          </div>
        </div>
        {tenancy.depositOut.length > 0 ? (
          <ul className="pays">
            {tenancy.depositOut.map((entry) => (
              <li key={entry.id}>
                <div>
                  <b>
                    {money(entry.amountCents)} · {RENT.depositOutKinds[entry.kind]}
                  </b>
                  <span>
                    {dayText(entry.date)}
                    {entry.note ? ` · ${entry.note}` : ''}
                  </span>
                </div>
                <Button size="xs" onClick={() => removeEntry.mutate(entry.id)}>
                  {RENT.remove}
                </Button>
              </li>
            ))}
          </ul>
        ) : null}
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
                    {money(payment.amountCents)} ·{' '}
                    {payment.kind === 'deposit' ? RECEIPT.deposit : monthText(payment.month)}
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

      {dialog === 'rent' || dialog === 'deposit' ? (
        <PaymentDialog tenancy={tenancy} kind={dialog} onClose={() => setDialog(null)} />
      ) : null}
      {editing ? (
        <PaymentDialog tenancy={tenancy} payment={editing} onClose={() => setEditing(null)} />
      ) : null}
      {dialog === 'charge' ? (
        <ChargeDialog tenancy={tenancy} onClose={() => setDialog(null)} />
      ) : null}
      {dialog === 'depositOut' ? (
        <DepositOutDialog tenancy={tenancy} onClose={() => setDialog(null)} />
      ) : null}
      {dialog === 'tenant' ? (
        <Modal title={RENT.editTenant} onClose={() => setDialog(null)}>
          <TenantForm
            listingId={listingId}
            rentCents={tenancy.rentCents}
            tenancy={tenancy}
            onDone={() => setDialog(null)}
          />
        </Modal>
      ) : null}
      {dialog === 'movedOut' ? (
        <Modal title={RENT.movedOutTitle} onClose={() => setDialog(null)}>
          <p>
            {RENT.movedOutOwing}: <b>{money(tenancy.owedCents)}</b>
            <br />
            {RENT.movedOutDeposit}: <b>{money(tenancy.depositHeldCents)}</b>
          </p>
          <p>{RENT.movedOutBody}</p>
          <Button onClick={statement}>{RENT.download}</Button>
          <label className="rent-check">
            <input
              type="checkbox"
              checked={saved}
              onChange={(event) => setSaved(event.target.checked)}
            />
            {RENT.movedOutSaved}
          </label>
          <div className="acts">
            <Button onClick={() => setDialog(null)}>{RENT.cancel}</Button>
            <Button
              variant="danger"
              disabled={!saved || movedOut.isPending}
              onClick={() => movedOut.mutate()}
            >
              {RENT.movedOutOk}
            </Button>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
