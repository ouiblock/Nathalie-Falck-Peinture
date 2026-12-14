import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { recordAdminAudit } from '@/lib/audit';
import { getOrderDetail, getSettingsMap } from '@/lib/db';
import { computeInvoiceTotals } from '@/lib/invoice';
import { createAtelierMailProvider, logEmailAttempt } from '@/lib/mail/resend';
import { resolveEmailLang } from '@/lib/mail/templates/gallery-emails';
import { renderInvoiceHtml, renderInvoiceText } from '@/lib/mail/templates/invoice';

export const POST: APIRoute = async ({ params, locals, redirect }) => {
  const id = params.id ?? '';
  const detail = await getOrderDetail(env.DB, id);
  if (!detail) {
    return redirect('/admin/commandes', 303);
  }

  const settings = await getSettingsMap(env.DB);
  const seller = {
    legalName: settings.legal_name ?? 'Nathalie Falck — Artiste-Auteur (APE 90.03A)',
    address: settings.legal_address ?? '19 Boulevard de Nancy, 67000 Strasbourg, France',
    siren: settings.legal_siren ?? '429 502 446',
    siret: settings.legal_siret ?? '429 502 446 00025',
    vatNumber: settings.legal_vat ?? 'FR90429502446',
  };

  const mailProvider = await createAtelierMailProvider(env.DB, env);

  const existing = detail.invoices[0];
  let invoiceId: string;
  let invoiceNumber: string;
  let issuedAtIso: string;
  let subtotalHtCents: number;
  let vatCents: number;
  let totalTtcCents: number;
  let vatRateBp: number;
  const isResend = Boolean(existing);

  if (existing) {
    invoiceId = existing.id;
    invoiceNumber = existing.number;
    issuedAtIso = existing.issued_at;
    subtotalHtCents = existing.subtotal_ht_cents;
    vatCents = existing.vat_cents;
    totalTtcCents = existing.total_ttc_cents;
    vatRateBp = existing.vat_rate_bp;
  } else {
    const rawVatBp = Number.parseInt(settings.vat_rate_bp ?? '550', 10);
    const totals = computeInvoiceTotals(detail.order.total_cents, Number.isFinite(rawVatBp) ? rawVatBp : 550);
    subtotalHtCents = totals.subtotalHtCents;
    vatCents = totals.vatCents;
    totalTtcCents = totals.totalTtcCents;
    vatRateBp = totals.vatRateBp;

    issuedAtIso = new Date().toISOString();
    const year = new Date().getUTCFullYear();
    const counterName = `invoice_${year}`;
    invoiceId = crypto.randomUUID();

    await env.DB.batch([
      env.DB.prepare('INSERT OR IGNORE INTO counters (name, value) VALUES (?1, 0)').bind(counterName),
      env.DB.prepare('UPDATE counters SET value = value + 1 WHERE name = ?1').bind(counterName),
      env.DB.prepare(
        `INSERT INTO invoices (id, number, order_id, issued_at, subtotal_ht_cents, vat_cents, total_ttc_cents, vat_rate_bp, currency, r2_key, sent_at, created_at)
         SELECT ?1, printf('F-%d-%04d', ?2, value), ?3, ?4, ?5, ?6, ?7, ?8, 'EUR', NULL, NULL, ?4
         FROM counters WHERE name = ?9`
      ).bind(
        invoiceId,
        year,
        id,
        issuedAtIso,
        subtotalHtCents,
        vatCents,
        totalTtcCents,
        vatRateBp,
        counterName
      ),
    ]);

    const created = await env.DB.prepare('SELECT number FROM invoices WHERE id = ?1')
      .bind(invoiceId)
      .first<{ number: string }>();

    if (!created) {
      throw new Error('Failed to create invoice atomically');
    }
    invoiceNumber = created.number;
  }

  const emailLang = resolveEmailLang(detail.order.client_lang);
  const templateData = {
    lang: emailLang,
    assetBaseUrl: env.SITE_URL ?? 'https://www.nathaliefalck.fr',
    invoiceNumber,
    orderNumber: detail.order.number,
    issuedAtIso,
    customerName: detail.order.customer_name,
    customerEmail: detail.order.customer_email,
    shippingAddress: detail.order.shipping_address,
    shippingPostalCode: detail.order.shipping_postal_code,
    shippingCity: detail.order.shipping_city,
    shippingCountry: detail.order.shipping_country,
    items: detail.items.map((it) => ({ title: it.title_snapshot, priceCents: it.price_cents })),
    shippingCents: detail.order.shipping_cents,
    subtotalHtCents,
    vatCents,
    totalTtcCents,
    vatRateBp,
    seller,
  };

  const html = renderInvoiceHtml(templateData);
  const text = renderInvoiceText(templateData);
  const r2Key = env.MEDIA ? `invoices/${invoiceNumber}.html` : null;

  if (env.MEDIA && r2Key) {
    await env.MEDIA.put(r2Key, html, {
      httpMetadata: { contentType: 'text/html; charset=utf-8' },
    });
    await env.DB.prepare('UPDATE invoices SET r2_key = ?2 WHERE id = ?1').bind(invoiceId, r2Key).run();
  }

  const subject =
    emailLang === 'fr'
      ? `Facture ${invoiceNumber} — Nathalie Falck (Commande ${detail.order.number})`
      : `Invoice ${invoiceNumber} — Nathalie Falck (Order ${detail.order.number})`;
  const mailResult = await mailProvider.send({
    to: detail.order.customer_email,
    subject,
    html,
    text,
    template: 'invoice',
  });

  if (mailResult.status === 'sent') {
    await env.DB.prepare('UPDATE invoices SET sent_at = ?2 WHERE id = ?1')
      .bind(invoiceId, new Date().toISOString())
      .run();
  }

  await logEmailAttempt(env.DB, {
    to: detail.order.customer_email,
    template: 'invoice',
    subject,
    result: mailResult,
    orderId: id,
  });

  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: isResend ? 'invoice.resend' : 'invoice.generate_and_send',
    entity: 'invoice',
    entityId: invoiceId,
    payload: { number: invoiceNumber, orderId: id, mailStatus: mailResult.status },
  });

  const actionLabel = isResend ? 'renvoyée' : 'générée et archivée';
  const msg =
    mailResult.status === 'sent'
      ? `Facture ${invoiceNumber} ${isResend ? 'renvoyée' : 'générée et envoyée'} via Resend à ${detail.order.customer_email}.`
      : `Facture ${invoiceNumber} ${actionLabel} (envoi Resend : ${mailResult.status}${mailResult.error ? ` — ${mailResult.error}` : ''}).`;

  return redirect(`/admin/commandes/${id}?msg=${encodeURIComponent(msg)}`, 303);
};
