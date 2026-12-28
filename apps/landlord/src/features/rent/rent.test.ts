import type { Tenancy } from '@rayza/api-client';
import { describe, expect, it } from 'vitest';
import { receiptPdf, wrap } from './receipt-pdf';
import { reminderUrl } from './reminder';
import { toCents } from './schemas';

describe('rent tracker', () => {
  it('reads amounts in rand', () => {
    expect(toCents('R2 200')).toBe(220_000);
    expect(toCents('99,50')).toBe(9_950);
    expect(toCents('0')).toBeNull();
    expect(toCents('2e3')).toBeNull();
  });

  it('writes a PDF whose cross-reference table points at its objects', () => {
    const pdf = String.fromCharCode(
      ...receiptPdf({ title: 'Rent receipt', rows: [['Tenant', 'Zoë (back) 🙂']], footer: 'x' }),
    );
    expect(pdf.startsWith('%PDF-1.4')).toBe(true);
    expect(pdf).toContain('(Zo\xeb \\(back\\) ?)');
    const start = Number(/startxref\n(\d+)/.exec(pdf)?.[1]);
    expect(pdf.slice(start, start + 4)).toBe('xref');
    const first = Number(/65535 f \n(\d{10})/.exec(pdf)?.[1]);
    expect(pdf.slice(first, first + 7)).toBe('1 0 obj');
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
