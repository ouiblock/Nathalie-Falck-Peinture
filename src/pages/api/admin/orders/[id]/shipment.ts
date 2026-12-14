import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { recordAdminAudit } from '@/lib/audit';
import { getOrderDetail } from '@/lib/db';
import { createAtelierMailProvider, logEmailAttempt } from '@/lib/mail/resend';
import { renderShipmentEmail } from '@/lib/mail/templates/gallery-emails';
import { getEmailTemplateOverrides } from '@/lib/mail/templates/overrides';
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

  const [mailProvider, emailOverrides] = await Promise.all([
    createAtelierMailProvider(env.DB, env),
    getEmailTemplateOverrides(env.DB),
  ]);
  const rendered = renderShipmentEmail({
    lang: detail.order.client_lang,
    customerName: detail.order.customer_name,
    orderNumber: detail.order.number,
    items: detail.items.map((i) => i.title_snapshot),
    carrier: parsed.data.carrier,
    trackingNumber: parsed.data.tracking_number,
    siteUrl: env.SITE_URL ?? 'https://www.nathaliefalck.fr',
    overrides: emailOverrides,
  });
  const subject = rendered.subject;
  const result = await mailProvider.send({
    to: detail.order.customer_email,
    subject,
    html: rendered.html,
    text: rendered.text,
    template: 'shipped',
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
