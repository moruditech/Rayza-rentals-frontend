import type { Tenancy } from '@rayza/api-client';
import { describe, expect, it } from 'vitest';
import { amountInWords, receiptMoney, receiptPdf, wrap } from './receipt-pdf';
import { statementPdf } from './statement-pdf';
import { reminderUrl } from './reminder';
import { toCents } from './schemas';

describe('rent tracker', () => {
  it('reads amounts in rand', () => {
    expect(toCents('R2 200')).toBe(220_000);
    expect(toCents('99,50')).toBe(9_950);
    expect(toCents('0')).toBeNull();
    expect(toCents('2e3')).toBeNull();
  });

  it('writes a receipt whose cross-reference table points at its objects', () => {
    const pdf = Array.from(
      receiptPdf({
        number: 'ABC123-001',
        amountCents: 180_000,
        tenant: 'Zoë (back) 🙂',
        landlord: 'Sipho Dlamini',
        room: 'Single room in Klarinet',
        month: 'December 2026',
        date: '1 December 2026',
        method: 'Cash',
        code: 'K7QM4XRD92TF',
        siteUrl: 'https://rooms.example',
      }),
      (byte) => String.fromCharCode(byte),
    ).join('');
    expect(pdf.startsWith('%PDF-1.4')).toBe(true);
    expect(pdf).toContain('(Zo\xeb \\(back\\) ?)');
    expect(pdf).toContain('(K7QM-4XRD-92TF)');
    expect(pdf).toContain('LekkerQ \\(Pty\\) Ltd');
    expect(pdf).toContain('(rooms.example/receipt)');
    const start = Number(/startxref\n(\d+)/.exec(pdf)?.[1]);
    expect(pdf.slice(start, start + 4)).toBe('xref');
    const first = Number(/65535 f \n(\d{10})/.exec(pdf)?.[1]);
    expect(pdf.slice(first, first + 7)).toBe('1 0 obj');
  });

  it('continues a long statement on another page', () => {
    const tenancy = {
      name: 'Sipho',
      statement: Array.from({ length: 60 }, () => ({
        month: '2026-01',
        rentCents: 180_000,
        chargesCents: 0,
        paidCents: 0,
        owingCents: 180_000,
      })),
      charges: [],
      payments: [],
      depositOut: [],
      depositCents: 0,
      owedCents: 10_800_000,
    } as unknown as Tenancy;
    const pdf = Array.from(statementPdf(tenancy, 'Room', 'Thandi', '2027-01-01'), (byte) =>
      String.fromCharCode(byte),
    ).join('');
    expect(pdf).toContain('/Count 2');
    const start = Number(/startxref\n(\d+)/.exec(pdf)?.[1]);
    expect(pdf.slice(start, start + 4)).toBe('xref');
  });

  it('writes the amount in words', () => {
    expect(amountInWords(180_000)).toBe('One thousand eight hundred rand');
    expect(amountInWords(250_550)).toBe('Two thousand five hundred and five rand and fifty cents');
    expect(receiptMoney(100_000_005)).toBe('R1 000 000.05');
  });

  it('wraps long values', () => {
    expect(wrap('aaaa bbbb cccc', 9)).toEqual(['aaaa bbbb', 'cccc']);
    expect(wrap('abcdefghij', 4)).toEqual(['abcd', 'efgh', 'ij']);
  });

  it('types the reminder into a WhatsApp link', () => {
    const tenancy = {
      name: 'Sipho',
      mobile: '+27821234567',
      balanceCents: 220_000,
      dueDate: '2027-01-01',
      state: 'late',
    } as Tenancy;
    const url = reminderUrl(tenancy, 'Thandi');
    expect(url.startsWith('https://wa.me/27821234567?text=')).toBe(true);
    expect(decodeURIComponent(url)).toContain('R2 200 rent was due on 1 January 2027. Thandi');
  });
});
