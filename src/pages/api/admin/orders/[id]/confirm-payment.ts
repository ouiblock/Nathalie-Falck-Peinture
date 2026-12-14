import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { recordAdminAudit } from '@/lib/audit';
import { getOrderDetail } from '@/lib/db';
import { createAtelierMailProvider, logEmailAttempt } from '@/lib/mail/resend';
import { renderPaymentConfirmedEmail } from '@/lib/mail/templates/gallery-emails';
import { getEmailTemplateOverrides } from '@/lib/mail/templates/overrides';

export const POST: APIRoute = async ({ params, request, locals, redirect }) => {
  const id = params.id ?? '';
  const detail = await getOrderDetail(env.DB, id);
  if (!detail) {
    return redirect('/admin/commandes', 303);
  }

  const form = await request.formData().catch(() => null);
  const resendOnly = String(form?.get('resend') ?? '') === '1';

  const { order, items } = detail;
  if (!resendOnly && !['pending_payment', 'awaiting_transfer', 'payment_mismatch'].includes(order.status)) {
    return redirect(
      `/admin/commandes/${id}?err=${encodeURIComponent('Cette commande est déjà confirmée ou clôturée.')}`,
      303
    );
  }

  if (!resendOnly) {
    const now = new Date().toISOString();
    const statements = [
      env.DB.prepare("UPDATE orders SET status = 'paid', updated_at = ?2 WHERE id = ?1").bind(id, now),
      ...items.map((item) =>
        env.DB.prepare("UPDATE artworks SET status = 'sold', updated_at = ?2 WHERE id = ?1").bind(item.artwork_id, now)
      ),
    ];
    await env.DB.batch(statements);
  }

  const [mailProvider, emailOverrides] = await Promise.all([
    createAtelierMailProvider(env.DB, env),
    getEmailTemplateOverrides(env.DB),
  ]);
  const rendered = renderPaymentConfirmedEmail({
    lang: order.client_lang,
    customerName: order.customer_name,
    orderNumber: order.number,
    items: items.map((i) => i.title_snapshot),
    totalCents: order.total_cents,
    paymentMethod: order.payment_method,
    siteUrl: env.SITE_URL ?? 'https://www.nathaliefalck.fr',
    overrides: emailOverrides,
  });
  const subject = rendered.subject;
  const result = await mailProvider.send({
    to: order.customer_email,
    subject,
    html: rendered.html,
    text: rendered.text,
    template: 'payment_received',
  });

  await logEmailAttempt(env.DB, {
    to: order.customer_email,
    template: 'payment_received',
    subject,
    result,
    orderId: id,
  });

  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: resendOnly ? 'order.resend_payment_email' : 'order.confirm_payment_manual',
    entity: 'order',
    entityId: id,
    payload: {
      paymentMethod: order.payment_method,
      previousStatus: order.status,
      artworkIds: items.map((i) => i.artwork_id),
      mailStatus: result.status,
    },
  });

  const successMsg = resendOnly
    ? `Email de bonne réception de paiement renvoyé à ${order.customer_email} (${result.status}).`
    : `Bonne réception du paiement confirmée : commande Payée et email envoyé à ${order.customer_email} (${result.status}).`;

  return redirect(`/admin/commandes/${id}?msg=${encodeURIComponent(successMsg)}`, 303);
};
