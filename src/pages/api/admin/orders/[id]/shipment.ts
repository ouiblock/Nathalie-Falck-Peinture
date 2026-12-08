import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { recordAdminAudit } from '@/lib/audit';
import { getOrderDetail } from '@/lib/db';
import { logEmailAttempt, ResendMailProvider } from '@/lib/mail/resend';
import { renderOrderStatusHtml, renderOrderStatusText } from '@/lib/mail/templates/order_confirmed';
import { canTransitionOrderStatus, shipmentInputSchema } from '@/lib/schemas';

export const POST: APIRoute = async ({ params, request, locals, redirect }) => {
  const id = params.id ?? '';
  const detail = await getOrderDetail(env.DB, id);
  if (!detail) {
    return redirect('/admin/commandes', 303);
  }

  const form = await request.formData();
  const parsed = shipmentInputSchema.safeParse({
    carrier: String(form.get('carrier') ?? ''),
    tracking_number: String(form.get('tracking_number') ?? ''),
  });

  if (!parsed.success) {
    const err = parsed.error.issues.map((i) => i.message).join(' · ');
    return redirect(`/admin/commandes/${id}?err=${encodeURIComponent(err)}`, 303);
  }

  if (!canTransitionOrderStatus(detail.order.status, 'shipped') && detail.order.status !== 'shipped') {
    return redirect(
      `/admin/commandes/${id}?err=${encodeURIComponent('La commande doit être payée ou en préparation avant expédition.')}`,
      303
    );
  }

  const now = new Date().toISOString();
  const shipmentId = crypto.randomUUID();
  await env.DB.batch([
    env.DB.prepare(
      'INSERT INTO shipments (id, order_id, carrier, tracking_number, shipped_at, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)'
    ).bind(shipmentId, id, parsed.data.carrier, parsed.data.tracking_number, now, now),
    env.DB.prepare('UPDATE orders SET status = ?2, updated_at = ?3 WHERE id = ?1').bind(id, 'shipped', now),
  ]);

  const mailProvider = new ResendMailProvider({
    apiKey: env.RESEND_API_KEY,
    from: env.MAIL_FROM ?? 'Nathalie Falck <atelier@nathaliefalck.fr>',
  });
  const trackingNote = `Transporteur : ${parsed.data.carrier} · N° de suivi : ${parsed.data.tracking_number}`;
  const mailData = {
    orderNumber: detail.order.number,
    customerName: detail.order.customer_name,
    artworkTitles: detail.items.map((i) => i.title_snapshot),
    totalCents: detail.order.total_cents,
    statusLabel: 'Expédiée',
    trackingNote,
  };
  const subject = `Votre œuvre est expédiée — Commande ${detail.order.number}`;
  const result = await mailProvider.send({
    to: detail.order.customer_email,
    subject,
    html: renderOrderStatusHtml(mailData),
    text: renderOrderStatusText(mailData),
    template: 'shipped',
    replyTo: env.ARTIST_EMAIL,
  });

  await logEmailAttempt(env.DB, {
    to: detail.order.customer_email,
    template: 'shipped',
    subject,
    result,
    orderId: id,
  });

  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: 'order.shipped',
    entity: 'shipment',
    entityId: shipmentId,
    payload: { orderId: id, carrier: parsed.data.carrier, tracking: parsed.data.tracking_number },
  });

  return redirect(
    `/admin/commandes/${id}?msg=${encodeURIComponent(`Expédition enregistrée (${parsed.data.carrier} · ${parsed.data.tracking_number}).`)}`,
    303
  );
};
