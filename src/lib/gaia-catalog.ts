export interface GaiaSizeSpec {
  key: string;
  shape: 'rond' | 'carre';
  sizeCm: number;
  label: string;
  baseEur: number;
  maxEur?: number;
  customSupplementEur: number;
  note?: string;
}

export const GAIA_ROUND_SIZES: GaiaSizeSpec[] = [
  { key: '20', shape: 'rond', sizeCm: 20, label: 'Ø 20 cm', baseEur: 95, customSupplementEur: 0 },
  { key: '30', shape: 'rond', sizeCm: 30, label: 'Ø 30 cm', baseEur: 150, customSupplementEur: 0 },
  { key: '40', shape: 'rond', sizeCm: 40, label: 'Ø 40 cm', baseEur: 350, customSupplementEur: 0 },
  { key: '50', shape: 'rond', sizeCm: 50, label: 'Ø 50 cm', baseEur: 495, customSupplementEur: 100 },
  { key: '60', shape: 'rond', sizeCm: 60, label: 'Ø 60 cm', baseEur: 595, customSupplementEur: 100 },
  { key: '70', shape: 'rond', sizeCm: 70, label: 'Ø 70 cm', baseEur: 995, customSupplementEur: 300 },
  { key: '80', shape: 'rond', sizeCm: 80, label: 'Ø 80 cm', baseEur: 1311, customSupplementEur: 300 },
  { key: '90', shape: 'rond', sizeCm: 90, label: 'Ø 90 cm', baseEur: 1890, customSupplementEur: 300 },
  { key: '100', shape: 'rond', sizeCm: 100, label: 'Ø 100 cm', baseEur: 2450, customSupplementEur: 300 },
  { key: '110', shape: 'rond', sizeCm: 110, label: 'Ø 110 cm', baseEur: 3570, customSupplementEur: 300 },
  { key: '120', shape: 'rond', sizeCm: 120, label: 'Ø 120 cm', baseEur: 5670, customSupplementEur: 300, note: 'Châssis spécial' },
];

export const GAIA_SQUARE_SIZES: GaiaSizeSpec[] = [
  { key: '30x30', shape: 'carre', sizeCm: 30, label: '30 × 30 cm', baseEur: 299, customSupplementEur: 0 },
  { key: '40x40', shape: 'carre', sizeCm: 40, label: '40 × 40 cm', baseEur: 399, customSupplementEur: 100 },
  { key: '50x50', shape: 'carre', sizeCm: 50, label: '50 × 50 cm', baseEur: 499, customSupplementEur: 100 },
  { key: '60x60', shape: 'carre', sizeCm: 60, label: '60 × 60 cm', baseEur: 659, customSupplementEur: 100 },
  { key: '70x70', shape: 'carre', sizeCm: 70, label: '70 × 70 cm', baseEur: 1059, customSupplementEur: 300 },
  { key: '80x80', shape: 'carre', sizeCm: 80, label: '80 × 80 cm', baseEur: 1559, customSupplementEur: 300 },
  { key: '90x90', shape: 'carre', sizeCm: 90, label: '90 × 90 cm', baseEur: 1859, customSupplementEur: 300 },
  { key: '100x100', shape: 'carre', sizeCm: 100, label: '100 × 100 cm', baseEur: 2559, customSupplementEur: 300 },
  { key: '120x120', shape: 'carre', sizeCm: 120, label: '120 × 120 cm', baseEur: 3500, maxEur: 4600, customSupplementEur: 300 },
  { key: '150x150', shape: 'carre', sizeCm: 150, label: '150 × 150 cm', baseEur: 5500, maxEur: 7500, customSupplementEur: 300 },
];

export const DEFAULT_ROUND_DIAMETERS_CSV = GAIA_ROUND_SIZES.map((s) => s.key).join(',');
export const DEFAULT_SQUARE_SIZES_CSV = GAIA_SQUARE_SIZES.map((s) => s.key).join(',');

export function formatEurWhole(amount: number): string {
  return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} €`;
}

export function lookupGaiaCustomPrice(shape: 'rond' | 'carre', sizeCm: number): {
  baseEur: number;
  maxEur?: number;
  supplementEur: number;
  totalBaseEur: number;
  totalCents: number;
  priceDisplay: string;
} {
  const list = shape === 'rond' ? GAIA_ROUND_SIZES : GAIA_SQUARE_SIZES;
  const exact = list.find((s) => s.sizeCm === sizeCm);
  if (!exact) {
    return {
      baseEur: 0,
      supplementEur: 0,
      totalBaseEur: 0,
      totalCents: 0,
      priceDisplay: 'Sur devis',
    };
  }
  const totalBaseEur = exact.baseEur + exact.customSupplementEur;
  const baseText = exact.maxEur
    ? `${formatEurWhole(exact.baseEur)} – ${formatEurWhole(exact.maxEur)}`
    : formatEurWhole(exact.baseEur);
  const priceDisplay =
    exact.customSupplementEur > 0
      ? `${baseText} (+${exact.customSupplementEur} € sur mesure)`
      : baseText;

  return {
    baseEur: exact.baseEur,
    maxEur: exact.maxEur,
    supplementEur: exact.customSupplementEur,
    totalBaseEur,
    totalCents: totalBaseEur * 100,
    priceDisplay,
  };
}
