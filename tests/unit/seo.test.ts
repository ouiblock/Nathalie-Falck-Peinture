import { describe, expect, it } from 'vitest';
import {
  buildCanonicalAndAlternates,
  buildCatalogJsonLd,
  buildFaqJsonLd,
  buildGlobalJsonLd,
  EU_ORIGIN,
  INTL_ORIGIN,
} from '@/lib/seo';

describe('SEO & GEO helpers', () => {
  it('builds canonical and bidirectional hreflang links for EU and International homepages', () => {
    const eu = buildCanonicalAndAlternates('eu', '/');
    expect(eu.canonical).toBe(`${EU_ORIGIN}/`);
    expect(eu.alternates.some((a) => a.hreflang === 'fr' && a.href === `${EU_ORIGIN}/`)).toBe(true);
    expect(eu.alternates.some((a) => a.hreflang === 'en' && a.href === `${INTL_ORIGIN}/`)).toBe(true);
    expect(eu.alternates.some((a) => a.hreflang === 'x-default' && a.href === `${INTL_ORIGIN}/`)).toBe(true);

    const intl = buildCanonicalAndAlternates('intl', '/international');
    expect(intl.canonical).toBe(`${INTL_ORIGIN}/`);
    expect(intl.alternates.some((a) => a.hreflang === 'ar' && a.href === `${INTL_ORIGIN}/`)).toBe(true);
  });

  it('maps EU and International portfolios bidirectionally and keeps EU-only routes on .fr', () => {
    const intlPf = buildCanonicalAndAlternates('intl', '/international/portfolio');
    expect(intlPf.canonical).toBe(`${INTL_ORIGIN}/international/portfolio`);
    expect(intlPf.alternates.some((a) => a.hreflang === 'fr' && a.href === `${EU_ORIGIN}/portfolio`)).toBe(true);

    const shop = buildCanonicalAndAlternates('eu', '/boutique');
    expect(shop.canonical).toBe(`${EU_ORIGIN}/boutique`);
    expect(shop.alternates.every((a) => a.href.startsWith(EU_ORIGIN))).toBe(true);
  });

  it('builds valid Person, ArtGallery, WebSite, FAQPage, and OfferCatalog JSON-LD schemas', () => {
    const graph = buildGlobalJsonLd('eu')['@graph'] as Array<Record<string, unknown>>;
    expect(graph).toHaveLength(3);
    expect(graph[0]['@type']).toBe('Person');
    expect(graph[1]['@type']).toEqual(['ArtGallery', 'LocalBusiness']);
    expect(graph[2]['@type']).toBe('WebSite');

    const faq = buildFaqJsonLd([{ question: 'Q?', answer: 'A.' }]);
    expect(faq['@type']).toBe('FAQPage');

    const catalogIntl = buildCatalogJsonLd('intl', [
      { title: 'Harmonie Dorée', image: '/demo/portfolio/rond-piano.jpg', priceEur: 2450 },
    ]);
    const firstItem = (catalogIntl.itemListElement as Array<{ item: Record<string, unknown> }>)[0].item;
    expect(firstItem['@type']).toBe('VisualArtwork');
    expect(firstItem.offers).toBeUndefined();
  });
});
