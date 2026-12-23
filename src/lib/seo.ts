export type SeoEdition = 'eu' | 'intl';

export const EU_ORIGIN = 'https://www.nathaliefalck.fr';
export const INTL_ORIGIN = 'https://www.nathaliefalck.com';

export interface HreflangLink {
  hreflang: string;
  href: string;
}

export interface SeoConfig {
  edition: SeoEdition;
  pathname: string;
  title: string;
  description: string;
  lang: string;
  ogImage?: string;
  ogType?: 'website' | 'article' | 'profile';
  noindex?: boolean;
  keywords?: string;
}

/**
 * Resolve canonical origin & bidirectional EU (.fr) <-> International (.com) hreflang alternates.
 */
export function buildCanonicalAndAlternates(
  edition: SeoEdition,
  pathname: string
): { canonical: string; alternates: HreflangLink[] } {
  const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');

  // Map equivalent paths between .fr (Europe) and .com (International)
  let euPath: string | null;
  let intlPath: string | null;

  if (cleanPath === '/' || cleanPath === '/international') {
    euPath = '/';
    intlPath = '/';
  } else if (cleanPath === '/portfolio' || cleanPath === '/international/portfolio') {
    euPath = '/portfolio';
    intlPath = '/international/portfolio';
  } else if (cleanPath === '/donnees-personnelles') {
    euPath = '/donnees-personnelles';
    intlPath = '/donnees-personnelles';
  } else if (cleanPath.startsWith('/international')) {
    euPath = '/';
    intlPath = cleanPath;
  } else {
    // EU-only routes (/boutique, /tarifs, /blog, etc.)
    euPath = cleanPath;
    intlPath = null;
  }

  const canonical =
    edition === 'intl'
      ? `${INTL_ORIGIN}${intlPath ?? '/'}`
      : `${EU_ORIGIN}${euPath ?? '/'}`;

  const alternates: HreflangLink[] = [];
  if (euPath) {
    const euUrl = `${EU_ORIGIN}${euPath}`;
    alternates.push(
      { hreflang: 'fr', href: euUrl },
      { hreflang: 'fr-FR', href: euUrl },
      { hreflang: 'de', href: euUrl },
      { hreflang: 'es', href: euUrl },
      { hreflang: 'it', href: euUrl }
    );
  }
  if (intlPath) {
    const intlUrl = `${INTL_ORIGIN}${intlPath}`;
    alternates.push(
      { hreflang: 'en', href: intlUrl },
      { hreflang: 'ru', href: intlUrl },
      { hreflang: 'zh', href: intlUrl },
      { hreflang: 'ja', href: intlUrl },
      { hreflang: 'ar', href: intlUrl },
      { hreflang: 'x-default', href: intlUrl }
    );
  } else if (euPath) {
    alternates.push({ hreflang: 'x-default', href: `${EU_ORIGIN}${euPath}` });
  }

  return { canonical, alternates };
}

/**
 * Core Person + ArtGallery/LocalBusiness + WebSite JSON-LD @graph for Google & AI Search (GEO).
 */
export function buildGlobalJsonLd(edition: SeoEdition): Record<string, unknown> {
  const origin = edition === 'intl' ? INTL_ORIGIN : EU_ORIGIN;
  const isIntl = edition === 'intl';

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${EU_ORIGIN}/#artist`,
        name: 'Nathalie Falck',
        alternateName: ['Atelier Nathalie Falck', "L'Atelier de Noé", 'Atelier de Noé — Nathalie Falck'],
        url: origin,
        image: `${origin}/demo/atelier-nathalie.jpg`,
        jobTitle: isIntl
          ? 'French Contemporary Painter & Sculptural Relief Artist'
          : 'Artiste Peintre Contemporaine & Sculptrice de Reliefs',
        description: isIntl
          ? 'Official gallery of French contemporary artist Nathalie Falck (formerly L’Atelier de Noé), based in Strasbourg since 1999. Creator of one-of-one monumental Gaïa Earth paintings in sculpted mineral relief, blessed sacred water, and 24K gold leaf.'
          : 'Site officiel et galerie de Nathalie Falck (anciennement L’Atelier de Noé), artiste peintre contemporaine à Strasbourg depuis 1999. Créatrice des toiles vibratoires uniques « Gaïa » en relief minéral sculpté, pigments profonds, eau sacrée bénite et feuille d’or.',
        knowsAbout: [
          'Peinture contemporaine en relief',
          'Toiles vibratoires Gaïa',
          'Feuille d’or 24 carats sur toile',
          'Sculpted mineral relief painting',
          'Monumental circular and square canvases',
          'Live painting performance',
        ],
        workLocation: {
          '@id': `${EU_ORIGIN}/#gallery`,
        },
        sameAs: [
          'https://www.nathaliefalck.fr',
          'https://www.nathaliefalck.com',
          'https://www.facebook.com/nathaliefalckpeintre/',
          'https://www.instagram.com/nathaliefalck.art/',
        ],
      },
      {
        '@type': ['ArtGallery', 'LocalBusiness'],
        '@id': `${EU_ORIGIN}/#gallery`,
        name: isIntl ? 'Maison Nathalie Falck — Strasbourg Atelier' : 'Atelier & Galerie Nathalie Falck',
        alternateName: ["L'Atelier de Noé — Nathalie Falck", 'Atelier de Noé'],
        url: origin,
        image: `${origin}/demo/hero-gaia-initial.jpg`,
        logo: `${origin}/favicon.png`,
        telephone: '+33662114147',
        email: 'contact@nathaliefalck.fr',
        priceRange: isIntl ? '€€€€' : '€€–€€€€',
        founder: { '@id': `${EU_ORIGIN}/#artist` },
        address: {
          '@type': 'PostalAddress',
          streetAddress: '19 Boulevard de Nancy',
          addressLocality: 'Strasbourg',
          postalCode: '67000',
          addressRegion: 'Grand Est',
          addressCountry: 'FR',
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: 48.58077,
          longitude: 7.73142,
        },
        areaServed: isIntl
          ? ['United Arab Emirates', 'United States', 'Switzerland', 'United Kingdom', 'Japan', 'China', 'Worldwide']
          : ['France', 'Strasbourg', 'Alsace', 'Switzerland', 'Belgium', 'Luxembourg', 'Germany', 'Europe'],
        openingHoursSpecification: {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
          opens: '10:00',
          closes: '19:00',
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${origin}/#website`,
        url: origin,
        name: isIntl ? 'Nathalie Falck — International Maison' : 'Nathalie Falck — Galerie Officielle',
        inLanguage: isIntl ? ['en', 'ru', 'zh', 'ja', 'ar'] : ['fr', 'en', 'de', 'es', 'it'],
        publisher: { '@id': `${EU_ORIGIN}/#artist` },
      },
    ],
  };
}

/**
 * FAQPage JSON-LD builder for Google Rich Results & AI Answer Engines (GEO).
 */
export function buildFaqJsonLd(items: Array<{ question: string; answer: string }>): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

/**
 * VisualArtwork OfferCatalog JSON-LD builder for Google Shopping/Images & GEO citations.
 */
export function buildCatalogJsonLd(
  edition: SeoEdition,
  items: Array<{
    title: string;
    description?: string;
    image: string;
    priceEur?: number;
    dimensions?: string;
    technique?: string;
    available?: boolean;
  }>
): Record<string, unknown> {
  const origin = edition === 'intl' ? INTL_ORIGIN : EU_ORIGIN;
  return {
    '@context': 'https://schema.org',
    '@type': 'OfferCatalog',
    name: edition === 'intl' ? 'Monumental Gaïa Works — Nathalie Falck' : 'Collection Gaïa — Nathalie Falck',
    url: origin,
    itemListElement: items.slice(0, 16).map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      item: {
        '@type': 'VisualArtwork',
        name: item.title,
        creator: { '@type': 'Person', name: 'Nathalie Falck' },
        artform: 'Painting',
        artMedium: item.technique || 'Sculpted mineral relief, pigments, 24K gold leaf on canvas',
        size: item.dimensions || undefined,
        image: item.image.startsWith('http') ? item.image : `${origin}${item.image}`,
        description: item.description || undefined,
        ...(item.priceEur && edition === 'eu'
          ? {
              offers: {
                '@type': 'Offer',
                price: String(item.priceEur),
                priceCurrency: 'EUR',
                availability: item.available === false ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
                url: `${origin}/#oeuvres`,
              },
            }
          : {}),
      },
    })),
  };
}
