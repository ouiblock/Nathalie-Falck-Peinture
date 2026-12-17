import { describe, expect, it } from 'vitest';
import { EU_FAQ_TRANSLATIONS, SUPPORTED_LANGS, TRANSLATIONS } from '@/lib/i18n/translations';

describe('European i18n completeness (FR / EN / DE / ES / IT)', () => {
  it('excludes RU and ZH on the European edition and exposes exactly 5 European languages', () => {
    expect([...SUPPORTED_LANGS]).toEqual(['fr', 'en', 'de', 'es', 'it']);
  });

  it('has 100% translation key parity across FR, EN, DE, ES, IT', () => {
    const frKeys = Object.keys(TRANSLATIONS.fr).sort();
    for (const lang of SUPPORTED_LANGS) {
      const keys = Object.keys(TRANSLATIONS[lang]).sort();
      expect(keys).toEqual(frKeys);
      for (const k of keys) {
        expect(TRANSLATIONS[lang][k].trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('provides full FAQ translations for EN, DE, ES, IT', () => {
    const expectedIds = [
      'faq-delais',
      'faq-4',
      'faq-2',
      'faq-entretien',
      'faq-1',
      'faq-3',
      'faq-5',
      'faq-boutique-editions',
    ];
    for (const lang of ['en', 'de', 'es', 'it'] as const) {
      for (const id of expectedIds) {
        expect(EU_FAQ_TRANSLATIONS[lang][id]?.question.length).toBeGreaterThan(5);
        expect(EU_FAQ_TRANSLATIONS[lang][id]?.answer.length).toBeGreaterThan(20);
      }
    }
  });
});
