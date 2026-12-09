import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { recordAdminAudit } from '@/lib/audit';
import { logEmailAttempt, ResendMailProvider } from '@/lib/mail/resend';
import { ORDER_STATUSES, type OrderStatus } from '@/lib/schemas';
import { generateOrderAccessCode, sha256Hex } from '@/lib/security/crypto';

export const prerender = false;

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export const POST: APIRoute = async ({ request, locals, redirect }) => {
  const form = await request.formData();

  const fullName = String(form.get('full_name') ?? '').trim();
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const phone = String(form.get('phone') ?? '').trim();
  const address = String(form.get('address') ?? '').trim();
  const postalCode = String(form.get('postal_code') ?? '').trim();
  const city = String(form.get('city') ?? '').trim();
  const country = String(form.get('country') ?? 'FR').trim().toUpperCase() || 'FR';

  const selectedArtworkId = String(form.get('artwork_id') ?? '').trim();
  const customTitle = String(form.get('custom_title') ?? '').trim();
  const rawFormat = String(form.get('custom_format') ?? 'rond');
  const customFormat: 'rond' | 'carre' | 'rect' =
    rawFormat === 'carre' ? 'carre' : rawFormat === 'rect' ? 'rect' : 'rond';

  const rawPriceEur = Number(String(form.get('price_eur') ?? '').replace(',', '.'));
  const rawShippingEur = Number(String(form.get('shipping_eur') ?? '0').replace(',', '.'));
  const shippingCents = Number.isFinite(rawShippingEur) && rawShippingEur >= 0 ? Math.round(rawShippingEur * 100) : 0;

  const rawPayment = String(form.get('payment_method') ?? 'transfer');
  const paymentMethod: 'transfer' | 'paypal' | 'stripe' =
    rawPayment === 'paypal' ? 'paypal' : rawPayment === 'stripe' ? 'stripe' : 'transfer';

  const rawStatus = String(form.get('status') ?? 'awaiting_transfer') as OrderStatus;
  const status: OrderStatus = ORDER_STATUSES.includes(rawStatus) ? rawStatus : 'awaiting_transfer';
  const notes = String(form.get('notes') ?? '').trim();
  const sendEmail = form.get('send_email') === '1';

  if (fullName.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || address.length < 3 || !postalCode || !city) {
    return redirect(
      `/admin/commandes/new?error=${encodeURIComponent('Veuillez renseigner tous les champs client obligatoires (*).')}`,
      303
    );
  }

  if (!selectedArtworkId && !customTitle) {
    return redirect(
      `/admin/commandes/new?error=${encodeURIComponent('Sélectionnez une œuvre du catalogue ou saisissez un titre d’œuvre.')}`,
      303
    );
  }

  const now = new Date().toISOString();
  const year = new Date().getUTCFullYear();
  const statements: D1PreparedStatement[] = [];

  let artworkId: string;
  let titleSnapshot = customTitle;
  let subtotalCents = Number.isFinite(rawPriceEur) && rawPriceEur >= 0 ? Math.round(rawPriceEur * 100) : 0;

  const isPaidOrFurther = ['paid', 'preparing', 'shipped', 'delivered', 'completed'].includes(status);

  if (selectedArtworkId) {
    const art = await env.DB.prepare('SELECT id, title, price_cents, status FROM artworks WHERE id = ?1 LIMIT 1')
      .bind(selectedArtworkId)
      .first<{ id: string; title: string; price_cents: number; status: string }>();
    if (!art) {
      return redirect(`/admin/commandes/new?error=${encodeURIComponent('Œuvre introuvable.')}`, 303);
    }
    artworkId = art.id;
    titleSnapshot = art.title;
    if (!Number.isFinite(rawPriceEur) || String(form.get('price_eur') ?? '').trim() === '') {
      subtotalCents = art.price_cents;
    }
    statements.push(
      env.DB.prepare('UPDATE artworks SET status = ?1, updated_at = ?2 WHERE id = ?3').bind(
        isPaidOrFurther ? 'sold' : 'reserved',
        now,
        art.id
      )
    );
  } else {
    artworkId = `custom-${crypto.randomUUID()}`;
    statements.push(
      env.DB.prepare(
        "INSERT INTO artworks (id, slug, title, year, technique, format, price_cents, currency, status, description, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 'EUR', ?8, ?9, ?10, ?10)"
      ).bind(
        artworkId,
        `commande-manuelle-${crypto.randomUUID().slice(0, 8)}`,
        titleSnapshot,
        String(year),
        'Commande manuelle enregistrée à l’atelier',
        customFormat,
        subtotalCents,
        isPaidOrFurther ? 'sold' : 'reserved',
        notes || 'Commande enregistrée manuellement depuis l’espace atelier.',
        now
      )
    );
  }

  const counterName = `order_${year}`;
  await env.DB.prepare('INSERT OR IGNORE INTO counters (name, value) VALUES (?1, 10)').bind(counterName).run();
  await env.DB.prepare('UPDATE counters SET value = value + 1 WHERE name = ?1').bind(counterName).run();
  const counterRow = await env.DB.prepare('SELECT value FROM counters WHERE name = ?1')
    .bind(counterName)
    .first<{ value: number }>();
  const seq = counterRow?.value ?? Math.floor(Date.now() % 10000);
  const orderNumber = `NF-${year}-${String(seq).padStart(4, '0')}`;

  const accessCode = generateOrderAccessCode();
  const lookupCodeHash = await sha256Hex(accessCode);

  const customerId = `cust-${crypto.randomUUID()}`;
  const orderId = `ord-${crypto.randomUUID()}`;
  const totalCents = subtotalCents + shippingCents;

  statements.push(
    env.DB.prepare(
      'INSERT INTO customers (id, email, full_name, phone, address_line1, postal_code, city, country, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?9)'
    ).bind(customerId, email, fullName, phone, address, postalCode, city, country, now)
  );

  statements.push(
    env.DB.prepare(
      "INSERT INTO orders (id, number, customer_id, status, payment_method, subtotal_cents, shipping_cents, vat_cents, total_cents, currency, shipping_name, shipping_address, shipping_postal_code, shipping_city, shipping_country, notes, lookup_code_hash, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 0, ?8, 'EUR', ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?16)"
    ).bind(
      orderId,
      orderNumber,
      customerId,
      status,
      paymentMethod,
      subtotalCents,
      shippingCents,
      totalCents,
      fullName,
      address,
      postalCode,
      city,
      country,
      notes,
      lookupCodeHash,
      now
    )
  );

  statements.push(
    env.DB.prepare(
      'INSERT INTO order_items (id, order_id, artwork_id, title_snapshot, price_cents) VALUES (?1, ?2, ?3, ?4, ?5)'
    ).bind(`oi-${crypto.randomUUID()}`, orderId, artworkId, titleSnapshot, subtotalCents)
  );

  await env.DB.batch(statements);

  let emailNote = '';
  if (sendEmail) {
    const siteUrl = (env.SITE_URL ?? 'https://nathaliefalck.fr').replace(/\/$/, '');
    const trackingUrl = `${siteUrl}/suivi`;
    const mailProvider = new ResendMailProvider({
      apiKey: env.RESEND_API_KEY,
      from: env.MAIL_FROM ?? 'Atelier Nathalie Falck <atelier@nathaliefalck.fr>',
    });
    const subject = `Confirmation de votre commande ${orderNumber} — Atelier Nathalie Falck`;
    const mailResult = await mailProvider.send({
      to: email,
      template: 'manual_order_confirmation',
      subject,
      html: `
        <div style="font-family: Georgia, serif; color: #1c1917; max-width: 580px; margin: 0 auto; line-height: 1.6;">
          <p>Bonjour ${escapeHtml(fullName)},</p>
          <p>Votre commande <strong>${escapeHtml(orderNumber)}</strong> a bien été enregistrée à l’atelier de Nathalie Falck.</p>
          <p><strong>Œuvre :</strong> ${escapeHtml(titleSnapshot)}</p>
          <div style="margin: 24px 0; padding: 16px; border: 1px solid #d6d3d1; background: #fafaf9;">
            <p style="margin: 0 0 6px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: #57534e;">Votre code personnel de suivi sécurisé</p>
            <p style="margin: 0; font-family: monospace; font-size: 20px; letter-spacing: 0.12em; font-weight: bold;">${escapeHtml(accessCode)}</p>
            <p style="margin: 8px 0 0; font-size: 13px; color: #57534e;">
              Suivez votre commande à tout moment sur <a href="${escapeHtml(trackingUrl)}">${escapeHtml(trackingUrl)}</a>.
            </p>
          </div>
          <p style="font-size: 12px; color: #78716c;">Atelier Nathalie Falck — 19 Boulevard de Nancy, 67000 Strasbourg</p>
        </div>
      `,
      text: `Bonjour ${fullName},\n\nVotre commande ${orderNumber} (${titleSnapshot}) a bien été enregistrée.\nCode personnel de suivi : ${accessCode}\nSuivi : ${trackingUrl}`,
    });

    await logEmailAttempt(env.DB, {
      to: email,
      template: 'manual_order_confirmation',
      subject,
      result: mailResult,
      orderId,
    });
    emailNote = ` · Email : ${mailResult.status}`;
  }

  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: 'order.manual_create',
    entity: 'order',
    entityId: orderId,
    payload: { number: orderNumber, totalCents, paymentMethod, status },
  });

  return redirect(
    `/admin/commandes/${orderId}?msg=${encodeURIComponent(`Commande ${orderNumber} créée (code de suivi client : ${accessCode}${emailNote}).`)}`,
    303
  );
};
