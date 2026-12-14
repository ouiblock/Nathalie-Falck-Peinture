import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { recordAdminAudit } from '@/lib/audit';
import { getOrderDetail } from '@/lib/db';
import { createAtelierMailProvider, logEmailAttempt } from '@/lib/mail/resend';
import { renderStatusUpdateEmail } from '@/lib/mail/templates/gallery-emails';
import { getEmailTemplateOverrides } from '@/lib/mail/templates/overrides';
import { canTransitionOrderStatus, orderStatusUpdateSchema } from '@/lib/schemas';

export const POST: APIRoute = async ({ params, request, locals, redirect }) => {
  const id = params.id ?? '';
  const detail = await getOrderDetail(env.DB, id);
  if (!detail) {
    return redirect('/admin/commandes', 303);
  }

  const form = await request.formData();
  const parsed = orderStatusUpdateSchema.safeParse({
    status: String(form.get('status') ?? detail.order.status),
    notes: String(form.get('notes') ?? ''),
  });

  if (!parsed.success) {
    return redirect(`/admin/commandes/${id}?err=${encodeURIComponent('Statut invalide.')}`, 303);
  }

  const nextStatus = parsed.data.status;
  if (!canTransitionOrderStatus(detail.order.status, nextStatus)) {
    return redirect(
      `/admin/commandes/${id}?err=${encodeURIComponent(`Transition non autorisée (${detail.order.status} → ${nextStatus}).`)}`,
      303
    );
  }

  const now = new Date().toISOString();
  await env.DB.prepare('UPDATE orders SET status = ?2, notes = ?3, updated_at = ?4 WHERE id = ?1')
    .bind(id, nextStatus, parsed.data.notes ?? detail.order.notes, now)
    .run();

  if (nextStatus !== detail.order.status) {
    const [mailProvider, emailOverrides] = await Promise.all([
      createAtelierMailProvider(env.DB, env),
      getEmailTemplateOverrides(env.DB),
    ]);
    const rendered = renderStatusUpdateEmail({
      lang: detail.order.client_lang,
      customerName: detail.order.customer_name,
      orderNumber: detail.order.number,
      items: detail.items.map((i) => i.title_snapshot),
      status: nextStatus,
      totalCents: detail.order.total_cents,
      paymentMethod: detail.order.payment_method,
      siteUrl: env.SITE_URL ?? 'https://www.nathaliefalck.fr',
      overrides: emailOverrides,
    });
    const subject = rendered.subject;
    const tplName =
      nextStatus === 'paid'
        ? 'payment_received'
        : nextStatus === 'preparing'
        ? 'order_preparing'
        : nextStatus === 'delivered'
        ? 'order_delivered'
        : 'order_status_update';
    const result = await mailProvider.send({
      to: detail.order.customer_email,
      subject,
      html: rendered.html,
      text: rendered.text,
      template: tplName,
    });
    await logEmailAttempt(env.DB, {
      to: detail.order.customer_email,
      template: tplName,
      subject,
      result,
      orderId: id,
    });
  }

  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: 'order.status_update',
    entity: 'order',
    entityId: id,
    payload: { from: detail.order.status, to: nextStatus },
  });

  return redirect(`/admin/commandes/${id}?msg=${encodeURIComponent('Statut mis à jour et journalisé.')}`, 303);
};
