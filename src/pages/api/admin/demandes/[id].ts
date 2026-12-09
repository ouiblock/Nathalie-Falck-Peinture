import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { recordAdminAudit } from '@/lib/audit';
import { getSettingsMap } from '@/lib/db';
import { logEmailAttempt, ResendMailProvider } from '@/lib/mail/resend';
import {
  getCustomRequestEmailSubject,
  renderCustomRequestEmailHtml,
  renderCustomRequestEmailText,
} from '@/lib/mail/templates/custom-request-reply';
import { SUPPORTED_LANGS, type SupportedLang } from '@/lib/i18n/translations';

export const prerender = false;

interface CustomRequestRow {
  id: string;
  client_name: string;
  client_email: string;
  client_lang?: string;
  shape: 'rond' | 'carre';
  variant_name: string;
  dimensions: string;
  room: string;
  natural_light: string;
  desired_colors: string;
  special_requests: string;
  status: string;
}

export const POST: APIRoute = async ({ params, request, locals, redirect }) => {
  const id = params.id ?? '';
  const row = await env.DB.prepare('SELECT * FROM custom_requests WHERE id = ?1 LIMIT 1')
    .bind(id)
    .first<CustomRequestRow>();

  if (!row) {
    return redirect('/admin/demandes', 303);
  }

  const form = await request.formData();
  const action = String(form.get('action') ?? 'replied');
  const rawReply = String(form.get('artist_reply') ?? '').trim();

  const status: 'approved' | 'rejected' | 'replied' =
    action === 'approved' ? 'approved' : action === 'rejected' ? 'rejected' : 'replied';

  const defaultReply =
    status === 'approved'
      ? 'Votre projet sur mesure est validé ! Les proportions, la lumière de votre pièce et les teintes choisies s’accordent parfaitement avec mon travail de matière. Je vous transmets très vite les modalités pour lancer la création à l’atelier.'
      : status === 'rejected'
      ? 'Merci beaucoup pour votre demande. En l’état, certains paramètres techniques ou de délai ne me permettent pas de réaliser cette pièce exactement ainsi, mais je serais ravie d’en discuter avec vous pour adapter le format ou les teintes.'
      : 'Merci pour ces précisions sur votre intérieur. Je reviens vers vous pour affiner ensemble les teintes et la lumière de votre future toile.';

  const artistReply = rawReply || defaultReply;
  const now = new Date().toISOString();

  await env.DB.prepare(
    'UPDATE custom_requests SET status = ?1, artist_reply = ?2, updated_at = ?3, replied_at = ?3 WHERE id = ?4'
  )
    .bind(status, artistReply, now, id)
    .run();

  const rawLang = (row.client_lang ?? 'fr') as SupportedLang;
  const clientLang: SupportedLang = SUPPORTED_LANGS.includes(rawLang) ? rawLang : 'fr';

  const settings = await getSettingsMap(env.DB);
  const siteUrl = (env.SITE_URL ?? 'https://nathaliefalck.fr').replace(/\/$/, '');
  const emailData = {
    clientName: row.client_name,
    lang: clientLang,
    status,
    artistReply,
    shape: row.shape,
    variantName: row.variant_name,
    dimensions: row.dimensions,
    room: row.room,
    naturalLight: row.natural_light,
    desiredColors: row.desired_colors,
    specialRequests: row.special_requests,
    siteUrl,
  };

  const mailProvider = new ResendMailProvider({
    apiKey: env.RESEND_API_KEY,
    from: env.MAIL_FROM ?? 'Nathalie Falck <atelier@nathaliefalck.fr>',
  });

  const subject = getCustomRequestEmailSubject(status, clientLang);

  const mailResult = await mailProvider.send({
    to: row.client_email,
    template: 'custom_request_reply',
    subject,
    html: renderCustomRequestEmailHtml(emailData),
    text: renderCustomRequestEmailText(emailData),
    replyTo: settings.artist_email ?? env.ARTIST_EMAIL,
  });

  await logEmailAttempt(env.DB, {
    to: row.client_email,
    template: 'custom_request_reply',
    subject,
    result: mailResult,
  });

  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: `custom_request.${status}`,
    entity: 'custom_request',
    entityId: id,
    payload: { mailStatus: mailResult.status },
  });

  const msg =
    mailResult.status === 'sent'
      ? `Décision enregistrée et email envoyé à ${row.client_email}.`
      : `Décision enregistrée (statut email : ${mailResult.status}${mailResult.error ? ` — ${mailResult.error}` : ''}).`;

  return redirect(`/admin/demandes?msg=${encodeURIComponent(msg)}`, 303);
};

