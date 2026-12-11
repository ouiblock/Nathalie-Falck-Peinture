export interface PricingLine {
  label: string;
  price: string;
}

export interface PricingCategory {
  id: string;
  title: string;
  subtitle: string;
  image_src: string;
  items: PricingLine[];
}

export interface PricingPageData {
  eyebrow: string;
  title: string;
  intro: string;
  artist_quote: string;
  categories: PricingCategory[];
  options_title: string;
  options_text: string;
  custom_title: string;
  custom_text: string;
  shipping_title: string;
  shipping_text: string;
  closing_text: string;
}

export const DEFAULT_PRICING_DATA: PricingPageData = {
  eyebrow: 'Grille tarifaire régulière · Fin 2026',
  title: 'Tarifs complets — Collection Gaïa',
  intro:
    'Je vous remercie chaleureusement pour l’intérêt porté à mes toiles vibratoires « Gaïa », qui sont bien plus qu’une simple peinture. Vous trouverez ci-dessous les repères tarifaires selon les formats et séries de l’atelier.',
  artist_quote:
    'Ces œuvres sont toutes uniques, chacune étant conçue comme un portail énergétique qui réaligne les énergies des lieux et des gens. Elles sont remplies de prières de paix et réalisées avec de l’eau sacrée bénie.',
  categories: [
    {
      id: 'rondes',
      title: 'Toiles Gaïa rondes',
      subtitle: 'Pièces uniques circulaires en relief, pigments minéraux et feuille d’or',
      image_src: '/demo/portfolio/rond-glacier.jpg',
      items: [
        { label: 'Ø 20 cm', price: '95 €' },
        { label: 'Ø 20 cm — Éclipse', price: '121 €' },
        { label: 'Ø 30 cm', price: '150 €' },
        { label: 'Ø 40 cm', price: '350 €' },
        { label: 'Ø 50 cm', price: '495 €' },
        { label: 'Ø 60 cm', price: '595 €' },
        { label: 'Ø 70 cm', price: '995 €' },
        { label: 'Ø 80 cm', price: '1 311 €' },
        { label: 'Ø 90 cm', price: '1 890 €' },
        { label: 'Ø 100 cm', price: '2 450 €' },
        { label: 'Ø 110 cm', price: '3 570 €' },
        { label: 'Ø 120 cm (châssis spécial)', price: '5 670 €' },
      ],
    },
    {
      id: 'zen',
      title: 'Série spéciale Zen & Lune',
      subtitle: 'Formats carrés intimes et créations lumineuses',
      image_src: '/demo/portfolio/rond-hiver.jpg',
      items: [
        { label: '20 × 20 cm', price: '65 €' },
        { label: '30 × 30 cm', price: '121 € / 222 €' },
        { label: '40 × 40 cm', price: '175 € / 195 €' },
        { label: 'Lune rétroéclairée — Ø 30 cm', price: '121 €' },
      ],
    },
    {
      id: 'carrees',
      title: 'Toiles Gaïa carrées — Classique',
      subtitle: 'Grands et moyens formats carrés sur toile montée sur châssis',
      image_src: '/demo/portfolio/halo-chevalet.jpg',
      items: [
        { label: '30 × 30 cm', price: '299 €' },
        { label: '40 × 40 cm', price: '399 €' },
        { label: '50 × 50 cm', price: '499 €' },
        { label: '60 × 60 cm', price: '659 €' },
        { label: '70 × 70 cm', price: '1 059 €' },
        { label: '80 × 80 cm', price: '1 559 €' },
        { label: '90 × 90 cm', price: '1 859 €' },
        { label: '100 × 100 cm', price: '2 559 €' },
        { label: '120 × 120 cm', price: '3 500 € / 4 600 €' },
        { label: '150 × 150 cm', price: '5 500 € / 7 500 €' },
      ],
    },
  ],
  options_title: 'Options & éditions spéciales',
  options_text:
    '• Option dédicace personnalisée au dos de la toile\n• Dragon Gaïa : supplément de +20 % (matière renforcée et énergies des dragons, à partir du format 70 × 70 cm)\n• Gold Gaïa : supplément de +30 % (format minimum 100 × 100 cm)',
  custom_title: 'Commandes personnalisées & sur mesure',
  custom_text:
    'Délai de réalisation indicatif : 2 à 7 mois · Le règlement s’effectue à 100 % à la commande.\n\nSuppléments sur mesure :\n• +100 € pour les formats carrés de 40 à 60 cm et ronds de 50 à 60 cm\n• +300 € pour les formats carrés de 70 à 150 cm et ronds à partir de 70 cm',
  shipping_title: 'Frais d’envoi & préparation (Chronopost avec assurance)',
  shipping_text:
    '• 25 € / 30 € / 35 € jusqu’au format 60 × 60 cm\n• Grands formats (au-delà de 60 cm) : sur devis personnalisé, contactez-moi directement.',
  closing_text:
    'Je reste à votre entière disposition pour peindre une œuvre personnalisée adaptée à votre espace, votre énergie et vos souhaits, ou pour vous envoyer les photos des toiles disponibles dans le format et les énergies recherchées.',
};

export async function getPricingPageData(db: D1Database): Promise<PricingPageData> {
  const row = await db
    .prepare("SELECT value FROM settings WHERE key = 'pricing_page_json' LIMIT 1")
    .first<{ value: string }>();

  if (!row?.value) {
    return DEFAULT_PRICING_DATA;
  }

  try {
    const parsed = JSON.parse(row.value) as Partial<PricingPageData>;
    return {
      ...DEFAULT_PRICING_DATA,
      ...parsed,
      categories: Array.isArray(parsed.categories) && parsed.categories.length > 0
        ? parsed.categories
        : DEFAULT_PRICING_DATA.categories,
    };
  } catch {
    return DEFAULT_PRICING_DATA;
  }
}

export function formatItemsToLines(items: PricingLine[]): string {
  return items.map((i) => `${i.label} | ${i.price}`).join('\n');
}

export function parseLinesToItems(raw: string): PricingLine[] {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const sep = line.includes('|') ? '|' : ':';
      const idx = line.indexOf(sep);
      if (idx === -1) return { label: line, price: '' };
      return {
        label: line.slice(0, idx).trim(),
        price: line.slice(idx + 1).trim(),
      };
    });
}
