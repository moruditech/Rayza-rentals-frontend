import { ApiError, type ReceiptCheck } from '@rayza/api-client';
import { RECEIPT, RECEIPT_CHECK as words, RENT } from '@rayza/content';
import { Callout } from '@rayza/ui';
import { dayText, monthText } from '@rayza/utils';
import { headers } from 'next/headers';
import { pageMetadata } from '../../features/seo/metadata';
import { SiteShell } from '../../features/site/site-shell';
import { checkReceipt } from '../../lib/api';

export const metadata = pageMetadata({
  title: words.title,
  description: words.title,
  path: '/receipt',
  index: false,
});

const money = (cents: number) =>
  `R${String(Math.floor(cents / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}.${String(cents % 100).padStart(2, '0')}`;

async function visitorIp() {
  const sent = await headers();
  return (
    sent.get('x-nf-client-connection-ip') ??
    sent.get('x-real-ip') ??
    sent.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    null
  );
}

async function look(code: string): Promise<ReceiptCheck | string> {
  try {
    return await checkReceipt(code, await visitorIp());
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    if (error.kind === 'not_found') return words.notFound;
    return error.kind === 'rate_limited' ? words.limited : words.failed;
  }
}

function Result({ receipt }: { receipt: ReceiptCheck }) {
  const rows = [
    [words.number, receipt.receiptNumber],
    [words.amount, money(receipt.amountCents)],
    [RECEIPT.tenant, receipt.tenantInitials],
    [RECEIPT.landlord, receipt.landlord],
    [RECEIPT.room, receipt.room],
    receipt.kind === 'deposit'
      ? [RECEIPT.for, RECEIPT.deposit]
      : [RECEIPT.month, monthText(receipt.month)],
    [RECEIPT.date, dayText(receipt.paidOn)],
    [RECEIPT.method, RENT.methods[receipt.method]],
    ...(receipt.balanceCents === null ? [] : [[RECEIPT.balance, money(receipt.balanceCents)]]),
  ];
  const cancelled = receipt.status === 'cancelled';
  return (
    <>
      <Callout tone={cancelled ? 'bad' : receipt.changedOn ? 'warning' : 'ok'}>
        <b>{cancelled ? words.cancelled : words.real}</b>{' '}
        {!cancelled && receipt.changedOn ? `${words.changed(dayText(receipt.changedOn))} ` : ''}
        {cancelled ? '' : words.match}
      </Callout>
      <dl className="rcpt">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

/** A plain form and a server-rendered answer, so it works without JavaScript. */
export default async function ReceiptPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string | string[] }>;
}) {
  const { code: given } = await searchParams;
  const code = (typeof given === 'string' ? given : '').replace(/[\s-]/g, '').toUpperCase();
  const found = code ? await look(code.slice(0, 40)) : null;
  return (
    <SiteShell>
      <div className="wrap doc">
        <h1>{words.title}</h1>
        <form action="/receipt" className="rcpt-form">
          <div className="field">
            <label htmlFor="code">{words.codeLabel}</label>
            <input
              id="code"
              name="code"
              className="fi"
              defaultValue={code.match(/.{1,4}/g)?.join('-')}
              autoComplete="off"
              autoCapitalize="characters"
              maxLength={20}
              required
            />
          </div>
          <button className="btn pri" type="submit">
            {words.submit}
          </button>
        </form>
        {typeof found === 'string' ? <Callout tone="bad">{found}</Callout> : null}
        {found && typeof found !== 'string' ? <Result receipt={found} /> : null}
      </div>
    </SiteShell>
  );
}
