import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { recordAdminAudit } from '@/lib/audit';
import { getOrderDetail } from '@/lib/db';
import { logEmailAttempt, ResendMailProvider } from '@/lib/mail/resend';
import { renderOrderStatusHtml, renderOrderStatusText } from '@/lib/mail/templates/order_confirmed';
import { canTransitionOrderStatus, orderStatusUpdateSchema } from '@/lib/schemas';

const STATUS_LABELS: Record<string, string> = {
  pending_payment: 'Paiement en cours',
  awaiting_transfer: 'Virement attendu',
  payment_mismatch: 'Écart de montant détecté',
  paid: 'Payée',
  preparing: 'En préparation à l’atelier',
  shipped: 'Expédiée',
  delivered: 'Livrée',
  completed: 'Réalisée',
  cancelled: 'Annulée',
  refunded: 'Remboursée',
};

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
    const mailProvider = new ResendMailProvider({
      apiKey: env.RESEND_API_KEY,
      from: env.MAIL_FROM ?? 'Nathalie Falck <atelier@nathaliefalck.fr>',
    });
    const mailData = {
      orderNumber: detail.order.number,
      customerName: detail.order.customer_name,
      artworkTitles: detail.items.map((i) => i.title_snapshot),
      totalCents: detail.order.total_cents,
      statusLabel: STATUS_LABELS[nextStatus] ?? nextStatus,
    };
    const subject = `Commande ${detail.order.number} — ${mailData.statusLabel}`;
    const result = await mailProvider.send({
      to: detail.order.customer_email,
      subject,
      html: renderOrderStatusHtml(mailData),
      text: renderOrderStatusText(mailData),
      template: 'order_status_update',
      replyTo: env.ARTIST_EMAIL,
    });
    await logEmailAttempt(env.DB, {
      to: detail.order.customer_email,
      template: 'order_status_update',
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
