import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { createAtelierMailProvider, logEmailAttempt } from '@/lib/mail/resend';
import {
  renderDeliveredEmail,
  renderOrderCreatedEmail,
  renderPaymentConfirmedEmail,
  renderPreparingEmail,
  renderShipmentEmail,
  resolveEmailLang,
} from '@/lib/mail/templates/gallery-emails';
import { getEmailTemplateOverrides } from '@/lib/mail/templates/overrides';

export const POST: APIRoute = async ({ request, redirect }) => {
  const form = await request.formData();
  const to = String(form.get('to') ?? '').trim();
  const template = String(form.get('template') ?? 'order_created');
  const lang = resolveEmailLang(String(form.get('lang') ?? 'fr'));

  if (!to || !to.includes('@')) {
    return redirect(
      `/admin/emails/preview?template=${encodeURIComponent(template)}&lang=${lang}&err=${encodeURIComponent('Adresse email de test invalide.')}`,
      303
    );
  }

  const overrides = await getEmailTemplateOverrides(env.DB);
  const siteUrl = env.SITE_URL ?? 'https://www.nathaliefalck.fr';
  const assetBaseUrl = new URL(request.url).origin;

  let rendered: { subject: string; html: string; text: string };
  if (template === 'payment_confirmed') {
    rendered = renderPaymentConfirmedEmail({
      lang,
      customerName: 'Camille Laurent',
      orderNumber: 'NF-2026-TEST',
      items: ['Gaïa Ronde Ø 80 cm — Écume & Or'],
      totalCents: 131100,
      siteUrl,
      assetBaseUrl,
      overrides,
    });
  } else if (template === 'preparing') {
    rendered = renderPreparingEmail({
      lang,
      customerName: 'Camille Laurent',
      orderNumber: 'NF-2026-TEST',
      items: ['Gaïa Ronde Ø 80 cm — Écume & Or'],
      siteUrl,
      assetBaseUrl,
      overrides,
    });
  } else if (template === 'shipment') {
    rendered = renderShipmentEmail({
      lang,
      customerName: 'Camille Laurent',
      orderNumber: 'NF-2026-TEST',
      items: ['Gaïa Ronde Ø 80 cm — Écume & Or'],
      carrier: 'Chronopost Assuré',
      trackingNumber: 'XY894512004FR',
      siteUrl,
      assetBaseUrl,
      overrides,
    });
  } else if (template === 'delivered') {
    rendered = renderDeliveredEmail({
      lang,
      customerName: 'Camille Laurent',
      orderNumber: 'NF-2026-TEST',
      items: ['Gaïa Ronde Ø 80 cm — Écume & Or'],
      siteUrl,
      assetBaseUrl,
      overrides,
    });
  } else {
    rendered = renderOrderCreatedEmail({
      lang,
      customerName: 'Camille Laurent',
      orderNumber: 'NF-2026-TEST',
      items: ['Gaïa Ronde Ø 80 cm — Écume & Or'],
      totalCents: 131100,
      paymentMethod: 'transfer',
      accessCode: 'TEST-1234-5678',
      siteUrl,
      assetBaseUrl,
      overrides,
    });
  }

  const mailProvider = await createAtelierMailProvider(env.DB, env);
  const subject = `[TEST] ${rendered.subject}`;
  const result = await mailProvider.send({
    to,
    subject,
    html: rendered.html,
    text: rendered.text,
    template: `test_${template}`,
  });

  await logEmailAttempt(env.DB, {
    to,
    template: `test_${template}`,
    subject,
    result,
  });

  const q =
    result.status === 'sent'
      ? `msg=${encodeURIComponent(`Email de test envoyé à ${to} (avec copie CCI vers Nathalie).`)}`
      : `err=${encodeURIComponent(`Envoi non abouti (${result.status}${result.error ? ` — ${result.error}` : ''}).`)}`;

  return redirect(`/admin/emails/preview?template=${encodeURIComponent(template)}&lang=${lang}&${q}`, 303);
};
