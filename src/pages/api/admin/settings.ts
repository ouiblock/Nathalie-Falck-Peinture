import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { recordAdminAudit } from '@/lib/audit';
import { DEFAULT_ROUND_DIAMETERS_CSV, DEFAULT_SQUARE_SIZES_CSV } from '@/lib/gaia-catalog';
import { settingsInputSchema } from '@/lib/schemas';

export const POST: APIRoute = async ({ request, locals, redirect }) => {
  const form = await request.formData();
  const parsed = settingsInputSchema.safeParse({
    vat_rate_bp: Number(String(form.get('vat_rate_bp') ?? '550')),
    artist_email: String(form.get('artist_email') ?? ''),
    legal_name: String(form.get('legal_name') ?? ''),
    legal_address: String(form.get('legal_address') ?? ''),
    legal_siren: String(form.get('legal_siren') ?? ''),
    legal_siret: String(form.get('legal_siret') ?? ''),
    legal_vat: String(form.get('legal_vat') ?? ''),
    custom_round_diameters: String(form.get('custom_round_diameters') ?? DEFAULT_ROUND_DIAMETERS_CSV),
    custom_square_sizes: String(form.get('custom_square_sizes') ?? DEFAULT_SQUARE_SIZES_CSV),
    paypal_handle: String(form.get('paypal_handle') ?? ''),
  });

  if (!parsed.success) {
    return redirect('/admin/parametres', 303);
  }

  const now = new Date().toISOString();
  const entries = Object.entries(parsed.data).map(([k, v]) =>
    env.DB.prepare(
      'INSERT INTO settings (key, value, updated_at) VALUES (?1, ?2, ?3) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at'
    ).bind(k, String(v), now)
  );
  await env.DB.batch(entries);

  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: 'settings.update',
    entity: 'settings',
    entityId: 'global',
    payload: { vat_rate_bp: parsed.data.vat_rate_bp, artist_email: parsed.data.artist_email },
  });

  return redirect('/admin/parametres?saved=1', 303);
};
