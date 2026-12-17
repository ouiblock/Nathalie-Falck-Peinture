import { z } from 'zod';
import { FAQ_ICON_KEYS } from './faq-icons';

export const ARTWORK_STATUSES = ['draft', 'available', 'reserved', 'sold', 'archived'] as const;
export const ARTWORK_FORMATS = ['rond', 'carre', 'rect'] as const;
export const ORDER_STATUSES = [
  'pending_payment',
  'awaiting_transfer',
  'payment_mismatch',
  'paid',
  'preparing',
  'shipped',
  'delivered',
  'completed',
  'cancelled',
  'refunded',
] as const;

export type ArtworkStatus = (typeof ARTWORK_STATUSES)[number];
export type ArtworkFormat = (typeof ARTWORK_FORMATS)[number];
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const artworkInputSchema = z.object({
  title: z.string().trim().min(2, 'Titre requis (2 caractères minimum)').max(160),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug invalide (minuscules, chiffres et tirets)'),
  year: z.string().trim().max(10).default('2026'),
  technique: z.string().trim().min(2, 'Technique requise').max(300),
  format: z.enum(ARTWORK_FORMATS),
  width_cm: z.number().positive().max(1000).nullable().optional(),
  height_cm: z.number().positive().max(1000).nullable().optional(),
  diameter_cm: z.number().positive().max(1000).nullable().optional(),
  price_cents: z.number().int().min(0, 'Prix invalide').max(100_000_000),
  stock_quantity: z.number().int().min(0, 'Stock invalide').max(999).default(1),
  status: z.enum(ARTWORK_STATUSES),
  description: z.string().trim().max(4000).default(''),
});

export type ArtworkInput = z.infer<typeof artworkInputSchema>;

export const orderStatusUpdateSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  notes: z.string().trim().max(2000).optional(),
});

export const shipmentInputSchema = z.object({
  carrier: z.string().trim().min(2, 'Transporteur requis').max(100),
  tracking_number: z.string().trim().min(3, 'Numéro de suivi requis').max(120),
});

export const settingsInputSchema = z.object({
  vat_rate_bp: z.number().int().min(0).max(3000),
  artist_email: z.email({ message: 'Email invalide' }).trim(),
  legal_name: z.string().trim().min(2).max(200),
  legal_address: z.string().trim().min(5).max(300),
  legal_siren: z.string().trim().min(9).max(30),
  legal_siret: z.string().trim().min(14).max(30),
  legal_vat: z.string().trim().min(4).max(30),
  custom_round_diameters: z.string().trim().min(2).max(120).optional(),
  custom_square_sizes: z.string().trim().min(2).max(120).optional(),
  paypal_handle: z.string().trim().max(160).optional(),
});

export const faqInputSchema = z.object({
  question: z.string().trim().min(5, 'Question requise (5 caractères min)').max(260),
  answer: z.string().trim().min(5, 'Réponse requise (5 caractères min)').max(2000),
  position: z.number().int().min(0).max(999).default(10),
  published: z.boolean().default(true),
  icon: z.enum(FAQ_ICON_KEYS).default('spark'),
  featured: z.boolean().default(false),
});

export type FaqInput = z.infer<typeof faqInputSchema>;

export const blogPostInputSchema = z.object({
  title: z.string().trim().min(3, 'Titre requis').max(180),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(180)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug invalide'),
  excerpt: z.string().trim().max(400).default(''),
  content: z.string().trim().min(10, 'Contenu requis').max(20000),
  cover_alt: z.string().trim().max(240).default(''),
  seo_title: z.string().trim().max(120).default(''),
  seo_description: z.string().trim().max(320).default(''),
  status: z.enum(['draft', 'published']).default('draft'),
});

export type BlogPostInput = z.infer<typeof blogPostInputSchema>;

export const ALLOWED_ORDER_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  pending_payment: ['paid', 'cancelled'],
  awaiting_transfer: ['paid', 'payment_mismatch', 'cancelled'],
  payment_mismatch: ['paid', 'cancelled'],
  paid: ['preparing', 'shipped', 'refunded'],
  preparing: ['shipped', 'refunded'],
  shipped: ['delivered', 'completed', 'refunded'],
  delivered: ['completed', 'refunded'],
  completed: ['refunded'],
  cancelled: [],
  refunded: [],
};

export function canTransitionOrderStatus(from: OrderStatus, to: OrderStatus): boolean {
  if (from === to) return true;
  return ALLOWED_ORDER_TRANSITIONS[from].includes(to);
}

export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}
