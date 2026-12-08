import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { recordAdminAudit } from '@/lib/audit';
import { getOrderDetail } from '@/lib/db';
import { logEmailAttempt, ResendMailProvider } from '@/lib/mail/resend';
import { renderOrderStatusHtml, renderOrderStatusText } from '@/lib/mail/templates/order_confirmed';

export const POST: APIRoute = async ({ params, locals, redirect }) => {
  const id = params.id ?? '';
  const detail = await getOrderDetail(env.DB, id);
  if (!detail) {
    return redirect('/admin/commandes', 303);
  }

  const { order, items } = detail;
  if (!['pending_payment', 'awaiting_transfer', 'payment_mismatch'].includes(order.status)) {
    return redirect(
      `/admin/commandes/${id}?err=${encodeURIComponent('Cette commande est déjà confirmée ou clôturée.')}`,
      303
    );
  }

  const now = new Date().toISOString();
  const statements = [
    env.DB.prepare("UPDATE orders SET status = 'paid', updated_at = ?2 WHERE id = ?1").bind(id, now),
    ...items.map((item) =>
      env.DB.prepare("UPDATE artworks SET status = 'sold', updated_at = ?2 WHERE id = ?1").bind(item.artwork_id, now)
    ),
  ];
  await env.DB.batch(statements);

  const mailProvider = new ResendMailProvider({
    apiKey: env.RESEND_API_KEY,
    from: env.MAIL_FROM ?? 'Nathalie Falck <atelier@nathaliefalck.fr>',
  });
  const mailData = {
    orderNumber: order.number,
    customerName: order.customer_name,
    artworkTitles: items.map((i) => i.title_snapshot),
    totalCents: order.total_cents,
    statusLabel: 'Paiement reçu et confirmé par l’artiste',
  };
  const subject = `Paiement confirmé — Commande ${order.number}`;
  const result = await mailProvider.send({
    to: order.customer_email,
    subject,
    html: renderOrderStatusHtml(mailData),
    text: renderOrderStatusText(mailData),
    template: 'payment_received',
    replyTo: env.ARTIST_EMAIL,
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
    action: 'order.confirm_payment_manual',
    entity: 'order',
    entityId: id,
    payload: {
      paymentMethod: order.payment_method,
      previousStatus: order.status,
      artworkIds: items.map((i) => i.artwork_id),
    },
  });

  return redirect(
    `/admin/commandes/${id}?msg=${encodeURIComponent('Réception du paiement confirmée : commande marquée Payée et œuvre passée en Vendue.')}`,
    303
  );
};
