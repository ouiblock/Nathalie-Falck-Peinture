import { describe, expect, it } from 'vitest';
import { computeInvoiceTotals, formatInvoiceNumber } from '@/lib/invoice';

describe('Invoice calculation & numbering', () => {
  it('computes HT and VAT in integer cents from TTC (5.5% = 550 bp)', () => {
    const res = computeInvoiceTotals(240000, 550);
    expect(res.totalTtcCents).toBe(240000);
    expect(res.subtotalHtCents + res.vatCents).toBe(240000);
    expect(res.subtotalHtCents).toBe(227488);
    expect(res.vatCents).toBe(12512);
  });

  it('handles 0% VAT cleanly', () => {
    const res = computeInvoiceTotals(150000, 0);
    expect(res.subtotalHtCents).toBe(150000);
    expect(res.vatCents).toBe(0);
  });

  it('formats gapless invoice numbers F-YYYY-NNNN', () => {
    expect(formatInvoiceNumber(2026, 1)).toBe('F-2026-0001');
    expect(formatInvoiceNumber(2026, 42)).toBe('F-2026-0042');
  });
});
