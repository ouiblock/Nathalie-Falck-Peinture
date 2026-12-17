export type FaqIconKey =
  | 'hourglass'
  | 'shipping'
  | 'custom'
  | 'care'
  | 'authenticity'
  | 'payment'
  | 'studio'
  | 'editions'
  | 'energy'
  | 'spark';

export interface FaqIconMeta {
  key: FaqIconKey;
  label: string;
  hint: string;
  /** Inner SVG markup for a 32x32 viewBox (rendered with thin gallery line-art + gold accent) */
  innerSvg: string;
}

/**
 * Bespoke gallery pictograms designed for Nathalie Falck's visual universe:
 * fine 1.35px strokes, organic orbital halos, and subtle gold leaf accents.
 */
export const FAQ_ICONS: readonly FaqIconMeta[] = [
  {
    key: 'hourglass',
    label: 'Temps & réalisation',
    hint: 'Délais de création et d’expédition',
    innerSvg: `
      <circle cx="16" cy="16" r="13.5" stroke="var(--color-gold-decor, #b89852)" stroke-opacity="0.45" stroke-width="1" stroke-dasharray="2 2.5"/>
      <path d="M10.5 7.5h11M10.5 24.5h11" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/>
      <path d="M12 7.5v2.4c0 2.3 1.7 4.2 4 6.1 2.3-1.9 4-3.8 4-6.1V7.5" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/>
      <path d="M12 24.5v-2.4c0-2.3 1.7-4.2 4-6.1 2.3 1.9 4 3.8 4 6.1v2.4" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/>
      <path d="M14.2 22.5h3.6l-1.8-2.2-1.8 2.2Z" fill="var(--color-gold-decor, #b89852)"/>
      <circle cx="16" cy="12.2" r="1" fill="var(--color-gold-decor, #b89852)"/>
    `,
  },
  {
    key: 'shipping',
    label: 'Livraison assurée',
    hint: 'Emballage sur mesure, transport et suivi',
    innerSvg: `
      <path d="M7.5 11.5 16 7l8.5 4.5v9L16 25l-8.5-4.5v-9Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/>
      <path d="M7.5 11.5 16 16l8.5-4.5M16 16v9" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/>
      <path d="M11.8 9.2 20.2 13.7" stroke="var(--color-gold-decor, #b89852)" stroke-width="1.35" stroke-linecap="round"/>
      <path d="M4 22.5c2.2 2.6 7.5 4 12.8 3.3 5.2-.7 9.6-3.3 11.2-6.3" stroke="var(--color-gold-decor, #b89852)" stroke-opacity="0.65" stroke-width="1.1" stroke-linecap="round"/>
      <circle cx="27.2" cy="17.2" r="1.3" fill="var(--color-gold-decor, #b89852)"/>
    `,
  },
  {
    key: 'custom',
    label: 'Sur mesure',
    hint: 'Personnaliser format, teintes et énergie',
    innerSvg: `
      <circle cx="15" cy="17" r="8.5" stroke="currentColor" stroke-width="1.35"/>
      <circle cx="15" cy="17" r="5" stroke="var(--color-gold-decor, #b89852)" stroke-width="1.1" stroke-dasharray="2.5 2"/>
      <path d="M11.5 17.5c1.5-2.2 3.2-2.6 4.7-1.1 1.1 1.1 2.4 1.1 3.3-.2" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M23.5 6.5 24.4 9l2.6.9-2.6.9-.9 2.5-.9-2.5L20 9.9l2.6-.9.9-2.5Z" fill="var(--color-gold-decor, #b89852)"/>
    `,
  },
  {
    key: 'care',
    label: 'Entretien des œuvres',
    hint: 'Préservation des reliefs, pigments et feuille d’or',
    innerSvg: `
      <path d="M24.5 7.5c-5.8.6-10.2 3.7-12.5 9.2-.7 1.7-1.1 3.5-1.3 5.3 1.9-.2 3.8-.7 5.5-1.5 5.3-2.5 8.1-6.9 8.3-13Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/>
      <path d="M7.5 25c2.2-2.8 5.2-6.1 10.5-10.8" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/>
      <path d="M13 17.8c2-.4 3.6-.1 5.1.8M16.2 14.3c1.6-.3 3-.1 4.2.5" stroke="var(--color-gold-decor, #b89852)" stroke-width="1.15" stroke-linecap="round"/>
      <circle cx="9.2" cy="10.2" r="1.2" fill="var(--color-gold-decor, #b89852)"/>
      <circle cx="12.5" cy="7.8" r="0.8" fill="var(--color-gold-decor, #b89852)" fill-opacity="0.7"/>
    `,
  },
  {
    key: 'authenticity',
    label: 'Pièce unique & certificat',
    hint: 'Signature et certificat d’authenticité',
    innerSvg: `
      <circle cx="16" cy="14" r="6.8" stroke="currentColor" stroke-width="1.35"/>
      <circle cx="16" cy="14" r="4" stroke="var(--color-gold-decor, #b89852)" stroke-width="1.1"/>
      <path d="M16 11.4l.7 1.8 1.9.7-1.9.7-.7 1.8-.7-1.8-1.9-.7 1.9-.7.7-1.8Z" fill="var(--color-gold-decor, #b89852)"/>
      <path d="M12.5 20.1 11 26l5-2.3 5 2.3-1.5-5.9" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>
    `,
  },
  {
    key: 'payment',
    label: 'Paiement & réservation',
    hint: 'Virement, PayPal et règlement sécurisé',
    innerSvg: `
      <path d="M16 6.5 24.5 9.8v5.9c0 5-3.4 8.7-8.5 10.3-5.1-1.6-8.5-5.3-8.5-10.3V9.8L16 6.5Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/>
      <path d="M12.5 16.2 15 18.6l4.8-5.2" stroke="var(--color-gold-decor, #b89852)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    `,
  },
  {
    key: 'studio',
    label: 'Visite d’atelier',
    hint: 'Rendez-vous à Strasbourg',
    innerSvg: `
      <rect x="9" y="8.5" width="14" height="10.5" rx="1" stroke="currentColor" stroke-width="1.35"/>
      <circle cx="16" cy="13.8" r="3.2" stroke="var(--color-gold-decor, #b89852)" stroke-width="1.2"/>
      <path d="M16 6v2.5M12 19l-2.3 6.5M20 19l2.3 6.5M16 19v5.2" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/>
    `,
  },
  {
    key: 'editions',
    label: 'Éditions & objets',
    hint: 'Calendrier 2027, bracelets et boutique',
    innerSvg: `
      <rect x="7.5" y="9" width="17" height="15.5" rx="1.5" stroke="currentColor" stroke-width="1.35"/>
      <path d="M7.5 13.8h17M12 6.8v3.6M20 6.8v3.6" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/>
      <circle cx="16" cy="19.2" r="2.7" stroke="var(--color-gold-decor, #b89852)" stroke-width="1.2"/>
      <circle cx="16" cy="19.2" r="0.9" fill="var(--color-gold-decor, #b89852)"/>
    `,
  },
  {
    key: 'energy',
    label: 'Univers Gaïa',
    hint: 'Toiles vibratoires et harmonie des lieux',
    innerSvg: `
      <circle cx="16" cy="16" r="9.5" stroke="currentColor" stroke-width="1.35"/>
      <ellipse cx="16" cy="16" rx="4.5" ry="9.5" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.15"/>
      <path d="M6.8 16h18.4" stroke="var(--color-gold-decor, #b89852)" stroke-width="1.2"/>
      <circle cx="16" cy="16" r="2" fill="var(--color-gold-decor, #b89852)"/>
    `,
  },
  {
    key: 'spark',
    label: 'Question générale',
    hint: 'Éclat doré minimaliste',
    innerSvg: `
      <path d="M16 6.5c.6 5.2 4.3 8.9 9.5 9.5-5.2.6-8.9 4.3-9.5 9.5-.6-5.2-4.3-8.9-9.5-9.5 5.2-.6 8.9-4.3 9.5-9.5Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/>
      <circle cx="16" cy="16" r="2" fill="var(--color-gold-decor, #b89852)"/>
    `,
  },
] as const;

export const FAQ_ICON_KEYS = FAQ_ICONS.map((i) => i.key) as [FaqIconKey, ...FaqIconKey[]];

const ICON_MAP = new Map<string, FaqIconMeta>(FAQ_ICONS.map((icon) => [icon.key, icon]));

export function normalizeFaqIconKey(value: string | null | undefined): FaqIconKey {
  if (value && ICON_MAP.has(value)) {
    return value as FaqIconKey;
  }
  return 'spark';
}

export function getFaqIconMeta(value: string | null | undefined): FaqIconMeta {
  return ICON_MAP.get(normalizeFaqIconKey(value)) ?? FAQ_ICONS[FAQ_ICONS.length - 1];
}

export function renderFaqIconSvg(
  value: string | null | undefined,
  size = 28,
  className = ''
): string {
  const icon = getFaqIconMeta(value);
  const cls = className ? ` class="${className}"` : '';
  return `<svg width="${size}" height="${size}" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"${cls}>${icon.innerSvg}</svg>`;
}

/** Map of icon key -> innerSvg for lightweight client-side hydration */
export function getFaqIconClientMap(): Record<FaqIconKey, string> {
  return Object.fromEntries(FAQ_ICONS.map((i) => [i.key, i.innerSvg])) as Record<FaqIconKey, string>;
}
