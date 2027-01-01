/**
 * The month-by-month statement as an A4 PDF, written by hand like the receipt.
 */
import type { Tenancy } from '@rayza/api-client';
import { RENT } from '@rayza/content';
import { dayText, monthText } from '@rayza/utils';
import { pdfDocument, pdfText, receiptMoney } from './receipt-pdf';

const HEIGHT = 842;
const LINES_PER_PAGE = 46;

type Line = { cells: string[]; bold?: boolean };

const signed = (cents: number) => (cents < 0 ? `-${receiptMoney(-cents)}` : receiptMoney(cents));

function lines(tenancy: Tenancy, room: string, landlord: string, today: string): Line[] {
  const row = (...cells: string[]): Line => ({ cells });
  const head = (...cells: string[]): Line => ({ cells, bold: true });
  const out: Line[] = [
    head(`Rayza Rentals ${RENT.statement.toLowerCase()}`),
    row(dayText(today)),
    row(tenancy.name),
    row(room),
    row(landlord),
    row(''),
    head(RENT.month, RENT.charged, RENT.paidColumn, RENT.owingColumn),
    ...tenancy.statement.map((item) =>
      row(
        item.month === null ? RENT.openingRow : monthText(item.month),
        signed(item.rentCents + item.chargesCents),
        signed(item.paidCents),
        signed(item.owingCents),
      ),
    ),
    head(RENT.owed, '', '', receiptMoney(tenancy.owedCents)),
  ];
  if (tenancy.charges.length > 0) {
    out.push(row(''), head(RENT.charges));
    for (const charge of tenancy.charges) {
      out.push(row(`${monthText(charge.month)}: ${charge.label}`, signed(charge.amountCents)));
    }
  }
  const deposits = tenancy.payments.filter((payment) => payment.kind === 'deposit');
  if (tenancy.depositCents > 0 || deposits.length > 0) {
    out.push(row(''), head(RENT.deposit));
    out.push(row(RENT.depositAsked, receiptMoney(tenancy.depositCents)));
    for (const paid of [...deposits].reverse()) {
      out.push(row(`${RENT.depositPaid} ${dayText(paid.paidOn)}`, receiptMoney(paid.amountCents)));
    }
    for (const entry of tenancy.depositOut) {
      const what = `${RENT.depositOutKinds[entry.kind]} ${dayText(entry.date)}`;
      out.push(row(entry.note ? `${what}: ${entry.note}` : what, signed(-entry.amountCents)));
    }
    out.push(head(RENT.depositHeld, receiptMoney(tenancy.depositHeldCents)));
  }
  return out;
}

const COLUMNS = [40, 250, 360, 470];

export function statementPdf(
  tenancy: Tenancy,
  room: string,
  landlord: string,
  today: string,
): Uint8Array<ArrayBuffer> {
  const all = lines(tenancy, room, landlord, today);
  const pages: string[] = [];
  for (let at = 0; at < all.length; at += LINES_PER_PAGE) {
    const page = all
      .slice(at, at + LINES_PER_PAGE)
      .flatMap((line, index) =>
        line.cells.map((cell, column) =>
          pdfText(
            line.bold ? 'F2' : 'F1',
            10,
            COLUMNS[column] ?? 40,
            HEIGHT - 50 - index * 16,
            cell,
          ),
        ),
      );
    pages.push(page.join('\n'));
  }
  return pdfDocument(pages, 595, HEIGHT);
}
