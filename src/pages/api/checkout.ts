import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { ResendMailProvider, logEmailAttempt } from '@/lib/mail/resend';
import { generateOrderAccessCode, sha256Hex } from '@/lib/security/crypto';

export const prerender = false;

const ArtworkItemSchema = z.object({
  type: z.literal('artwork'),
  id: z.string().trim().min(1).max(100),
  title: z.string().trim().min(1).max(200),
});

const CustomItemSchema = z.object({
  type: z.literal('custom'),
  shape: z.enum(['rond', 'carre']),
  variant_name: z.string().trim().min(1).max(120),
  size_label: z.string().trim().min(1).max(60),
  size_cm: z.number().int().min(20).max(300),
});

const CheckoutSchema = z.object({
  customer: z.object({
    full_name: z.string().trim().min(2, 'Veuillez indiquer votre nom complet.').max(120),
    email: z.string().trim().email('Adresse email invalide.').max(180),
    phone: z.string().trim().max(40).optional().default(''),
    address: z.string().trim().min(4, 'Veuillez indiquer votre adresse de livraison.').max(200),
    postal_code: z.string().trim().min(2, 'Code postal requis.').max(20),
    city: z.string().trim().min(2, 'Ville requise.').max(100),
    country: z.string().trim().min(2).max(60).optional().default('FR'),
  }),
  payment_method: z.enum(['transfer', 'paypal']),
  notes: z.string().trim().max(1000).optional().default(''),
  items: z.array(z.discriminatedUnion('type', [ArtworkItemSchema, CustomItemSchema])).min(1).max(10),
});

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json().catch(() => null);
  const parsed = CheckoutSchema.safeParse(body);
  if (!parsed.success) {
    return json({ error: parsed.error.issues[0]?.message ?? 'Données de commande invalides.' }, 400);
  }

  const { customer, payment_method, notes, items } = parsed.data;
  const now = new Date().toISOString();
  const year = new Date().getUTCFullYear();

  // Deduplicate catalog artwork IDs
  const seenArtworkKeys = new Set<string>();
  const resolvedItems: Array<{
    artworkId: string;
    titleSnapshot: string;
    priceCents: number;
    isCustom: boolean;
    customInsert?: {
      id: string;
      slug: string;
      title: string;
      format: 'rond' | 'carre';
      sizeCm: number;
      description: string;
    };
  }> = [];

  for (const item of items) {
    if (item.type === 'artwork') {
      if (seenArtworkKeys.has(item.id)) continue;
      seenArtworkKeys.add(item.id);

      const row = await env.DB.prepare(
        'SELECT id, slug, title, price_cents, status FROM artworks WHERE id = ?1 OR slug = ?1 LIMIT 1'
      )
        .bind(item.id)
        .first<{ id: string; slug: string; title: string; price_cents: number; status: string }>();

      if (!row) {
        return json({ error: `Œuvre introuvable : ${item.title}.` }, 404);
      }
      if (row.status !== 'available') {
        return json(
          { error: `L’œuvre « ${row.title} » n’est plus disponible (déjà réservée ou vendue).` },
          409
        );
      }

      resolvedItems.push({
        artworkId: row.id,
        titleSnapshot: row.title,
        priceCents: row.price_cents,
        isCustom: false,
      });
    } else {
      const customId = `custom-${crypto.randomUUID()}`;
      const shapeLabel = item.shape === 'rond' ? 'Œuvre ronde' : 'Œuvre carrée';
      const title = `Sur mesure — ${shapeLabel} · ${item.variant_name} · ${item.size_label}`;
      resolvedItems.push({
        artworkId: customId,
        titleSnapshot: title,
        priceCents: 0,
        isCustom: true,
        customInsert: {
          id: customId,
          slug: `sur-mesure-${crypto.randomUUID().slice(0, 8)}`,
          title,
          format: item.shape,
          sizeCm: item.size_cm,
          description: `Commande sur mesure (${shapeLabel}, nuance ${item.variant_name}, format ${item.size_label}). Délai indicatif : 3 à 7 mois.`,
        },
      });
    }
  }

  if (resolvedItems.length === 0) {
    return json({ error: 'Votre panier est vide.' }, 400);
  }

  // Reserve catalog artworks atomically (prevent double-sale of unique pieces)
  const reservedArtworkIds: string[] = [];
  for (const item of resolvedItems) {
    if (!item.isCustom) {
      const res = await env.DB.prepare(
        "UPDATE artworks SET status = 'reserved', updated_at = ?1 WHERE id = ?2 AND status = 'available'"
      )
        .bind(now, item.artworkId)
        .run();

      if ((res.meta?.changes ?? 0) !== 1) {
        // Rollback any previously reserved artworks in this request
        for (const prevId of reservedArtworkIds) {
          await env.DB.prepare("UPDATE artworks SET status = 'available', updated_at = ?1 WHERE id = ?2")
            .bind(now, prevId)
            .run();
        }
        return json(
          { error: `L’œuvre « ${item.titleSnapshot} » vient d’être réservée par un autre collectionneur.` },
          409
        );
      }
      reservedArtworkIds.push(item.artworkId);
    }
  }

  // Generate sequential order number via counters
  const counterName = `order_${year}`;
  await env.DB.prepare('INSERT OR IGNORE INTO counters (name, value) VALUES (?1, 10)').bind(counterName).run();
  await env.DB.prepare('UPDATE counters SET value = value + 1 WHERE name = ?1').bind(counterName).run();
  const counterRow = await env.DB.prepare('SELECT value FROM counters WHERE name = ?1')
    .bind(counterName)
    .first<{ value: number }>();
  const seq = counterRow?.value ?? Math.floor(Date.now() % 10000);
  const orderNumber = `NF-${year}-${String(seq).padStart(4, '0')}`;

  // Generate unique high-entropy order access code (stored ONLY as SHA-256 hash)
  const accessCode = generateOrderAccessCode();
  const lookupCodeHash = await sha256Hex(accessCode);

  const customerId = `cust-${crypto.randomUUID()}`;
  const orderId = `ord-${crypto.randomUUID()}`;
  const subtotalCents = resolvedItems.reduce((sum, item) => sum + item.priceCents, 0);
  const orderStatus = payment_method === 'transfer' ? 'awaiting_transfer' : 'pending_payment';

  const statements: D1PreparedStatement[] = [];

  for (const item of resolvedItems) {
    if (item.customInsert) {
      const c = item.customInsert;
      statements.push(
        env.DB.prepare(
          "INSERT INTO artworks (id, slug, title, year, technique, width_cm, height_cm, diameter_cm, format, price_cents, currency, status, description, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, 0, 'EUR', 'reserved', ?10, ?11, ?11)"
        ).bind(
          c.id,
          c.slug,
          c.title,
          String(year),
          'Commande sur mesure — Matière sculptée, pigments et feuille d’or',
          c.format === 'carre' ? c.sizeCm : null,
          c.format === 'carre' ? c.sizeCm : null,
          c.format === 'rond' ? c.sizeCm : null,
          c.format,
          c.description,
          now
        )
      );
    }
  }

  statements.push(
    env.DB.prepare(
      'INSERT INTO customers (id, email, full_name, phone, address_line1, postal_code, city, country, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?9)'
    ).bind(
      customerId,
      customer.email.toLowerCase(),
      customer.full_name,
      customer.phone,
      customer.address,
      customer.postal_code,
      customer.city,
      customer.country,
      now
    )
  );

  statements.push(
    env.DB.prepare(
      "INSERT INTO orders (id, number, customer_id, status, payment_method, subtotal_cents, shipping_cents, vat_cents, total_cents, currency, shipping_name, shipping_address, shipping_postal_code, shipping_city, shipping_country, notes, lookup_code_hash, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, 0, 0, ?6, 'EUR', ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?14)"
    ).bind(
      orderId,
      orderNumber,
      customerId,
      orderStatus,
      payment_method,
      subtotalCents,
      customer.full_name,
      customer.address,
      customer.postal_code,
      customer.city,
      customer.country,
      notes,
      lookupCodeHash,
      now
    )
  );

  for (const item of resolvedItems) {
    statements.push(
      env.DB.prepare(
        'INSERT INTO order_items (id, order_id, artwork_id, title_snapshot, price_cents) VALUES (?1, ?2, ?3, ?4, ?5)'
      ).bind(`oi-${crypto.randomUUID()}`, orderId, item.artworkId, item.titleSnapshot, item.priceCents)
    );
  }

  await env.DB.batch(statements);

  // Fetch PayPal handle if configured
  const paypalSetting = await env.DB.prepare("SELECT value FROM settings WHERE key = 'paypal_handle'")
    .first<{ value: string }>()
    .catch(() => null);
  const paypalHandle = paypalSetting?.value ?? '';

  // Send confirmation email containing the unique access code
  const siteUrl = env.SITE_URL ?? 'https://nathaliefalck.fr';
  const trackingUrl = `${siteUrl.replace(/\/$/, '')}/suivi`;
  const paymentLabel = payment_method === 'transfer' ? 'Virement bancaire (100 % à la commande)' : 'PayPal (100 % à la commande)';
  const itemsListHtml = resolvedItems.map((i) => `<li>${escapeHtml(i.titleSnapshot)}</li>`).join('');
  const itemsListText = resolvedItems.map((i) => `- ${i.titleSnapshot}`).join('\n');

  const mailProvider = new ResendMailProvider({
    apiKey: env.RESEND_API_KEY,
    from: env.MAIL_FROM ?? 'Atelier Nathalie Falck <contact@nathaliefalck.fr>',
  });

  const subject = `Confirmation de votre commande ${orderNumber} — Atelier Nathalie Falck`;
  const mailResult = await mailProvider.send({
    to: customer.email.toLowerCase(),
    template: 'order_confirmation_access_code',
    subject,
    html: `
      <div style="font-family: Georgia, serif; color: #1c1917; max-width: 580px; margin: 0 auto; line-height: 1.6;">
        <p>Bonjour ${escapeHtml(customer.full_name)},</p>
        <p>Votre demande de commande <strong>${escapeHtml(orderNumber)}</strong> a bien été enregistrée auprès de l’atelier de Nathalie Falck.</p>
        <p><strong>Œuvres concernées :</strong></p>
        <ul>${itemsListHtml}</ul>
        <p><strong>Mode de règlement souhaité :</strong> ${escapeHtml(paymentLabel)}</p>
        <div style="margin: 24px 0; padding: 16px; border: 1px solid #d6d3d1; background: #fafaf9;">
          <p style="margin: 0 0 6px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: #57534e;">Votre code personnel de suivi sécurisé</p>
          <p style="margin: 0; font-family: monospace; font-size: 20px; letter-spacing: 0.12em; font-weight: bold;">${escapeHtml(accessCode)}</p>
          <p style="margin: 8px 0 0; font-size: 13px; color: #57534e;">
            Conservez ce code précieusement : il vous permet de consulter à tout moment l’avancement de votre commande et vos coordonnées sur <a href="${escapeHtml(trackingUrl)}">${escapeHtml(trackingUrl)}</a>, sans création de compte.
          </p>
        </div>
        <p>Nathalie vous recontactera personnellement sous 48 h avec les instructions de règlement et le calendrier précis.</p>
        <p style="font-size: 12px; color: #78716c;">Atelier Nathalie Falck — 19 Boulevard de Nancy, 67000 Strasbourg</p>
      </div>
    `,
    text: [
      `Bonjour ${customer.full_name},`,
      '',
      `Votre commande ${orderNumber} a bien été enregistrée auprès de l'atelier Nathalie Falck.`,
      '',
      'Œuvres :',
      itemsListText,
      '',
      `Mode de règlement : ${paymentLabel}`,
      '',
      `Code personnel de suivi sécurisé : ${accessCode}`,
      `Consulter votre suivi : ${trackingUrl}`,
      '',
      'Nathalie vous recontactera personnellement sous 48 h.',
    ].join('\n'),
  });

  await logEmailAttempt(env.DB, {
    to: customer.email.toLowerCase(),
    template: 'order_confirmation_access_code',
    subject,
    result: mailResult,
    orderId,
  });

  return json({
    ok: true,
    orderNumber,
    accessCode,
    paymentMethod: payment_method,
    paypalHandle,
    emailStatus: mailResult.status,
  });
};
