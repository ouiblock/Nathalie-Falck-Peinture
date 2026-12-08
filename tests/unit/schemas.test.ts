import { describe, expect, it } from 'vitest';
import { artworkInputSchema, slugify } from '@/lib/schemas';

describe('Zod schemas & slugify', () => {
  it('validates a valid artwork payload with integer cents', () => {
    const parsed = artworkInputSchema.safeParse({
      title: 'Souffle Boréal',
      slug: 'souffle-boreal',
      year: '2026',
      technique: 'Techniques mixtes et feuille d’or',
      format: 'rond',
      diameter_cm: 80,
      price_cents: 240000,
      status: 'available',
      description: 'Pièce unique',
    });
    expect(parsed.success).toBe(true);
  });

  it('rejects non-integer price_cents or invalid slug', () => {
    const parsed = artworkInputSchema.safeParse({
      title: 'Test',
      slug: 'Invalid Slug!',
      technique: 'Acrylique',
      format: 'carre',
      price_cents: 2400.5,
      status: 'draft',
    });
    expect(parsed.success).toBe(false);
  });

  it('normalizes accents when slugifying', () => {
    expect(slugify('Éclat d’Azur — N° 4')).toBe('eclat-d-azur-n-4');
  });
});
