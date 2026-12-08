export interface InvoiceTotals {
  subtotalHtCents: number;
  vatCents: number;
  totalTtcCents: number;
  vatRateBp: number;
}

/**
 * Computes HT and VAT from a TTC amount in integer cents and VAT rate in basis points (550 = 5.50%).
 */
export function computeInvoiceTotals(totalTtcCents: number, vatRateBp: number): InvoiceTotals {
  if (!Number.isInteger(totalTtcCents) || totalTtcCents < 0) {
    throw new Error('totalTtcCents must be a non-negative integer');
  }
  if (!Number.isInteger(vatRateBp) || vatRateBp < 0) {
    throw new Error('vatRateBp must be a non-negative integer');
  }
  const subtotalHtCents = Math.round((totalTtcCents * 10000) / (10000 + vatRateBp));
  const vatCents = totalTtcCents - subtotalHtCents;
  return {
    subtotalHtCents,
    vatCents,
    totalTtcCents,
    vatRateBp,
  };
}

export function formatInvoiceNumber(year: number, sequence: number): string {
  return `F-${year}-${String(sequence).padStart(4, '0')}`;
}

export function formatEurCents(cents: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(cents / 100);
}
