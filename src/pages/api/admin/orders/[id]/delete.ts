import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { recordAdminAudit } from '@/lib/audit';
import { getOrderDetail } from '@/lib/db';

export const prerender = false;

export const POST: APIRoute = async ({ params, locals, redirect }) => {
  const id = params.id ?? '';
  const detail = await getOrderDetail(env.DB, id);
  if (!detail) {
    return redirect('/admin/commandes', 303);
  }

  const now = new Date().toISOString();
  const statements: D1PreparedStatement[] = [];

  // Detach email logs so history is preserved
  statements.push(env.DB.prepare('UPDATE emails_log SET order_id = NULL WHERE order_id = ?1').bind(id));

  // Delete invoices & shipments & order_items linked to this mistaken order
  statements.push(env.DB.prepare('DELETE FROM invoices WHERE order_id = ?1').bind(id));
  statements.push(env.DB.prepare('DELETE FROM shipments WHERE order_id = ?1').bind(id));
  statements.push(env.DB.prepare('DELETE FROM order_items WHERE order_id = ?1').bind(id));
  statements.push(env.DB.prepare('DELETE FROM orders WHERE id = ?1').bind(id));

  // Release reserved catalog artworks back to 'available', or delete temporary custom-* artworks
  for (const item of detail.items) {
    if (item.artwork_id.startsWith('custom-')) {
      statements.push(env.DB.prepare('DELETE FROM artworks WHERE id = ?1').bind(item.artwork_id));
    } else {
      statements.push(
        env.DB.prepare(
          "UPDATE artworks SET status = 'available', updated_at = ?1 WHERE id = ?2 AND status IN ('reserved', 'sold')"
        ).bind(now, item.artwork_id)
      );
    }
  }

  await env.DB.batch(statements);

  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: 'order.delete',
    entity: 'order',
    entityId: id,
    payload: { number: detail.order.number, customerEmail: detail.order.customer_email },
  });

  return redirect(
    `/admin/commandes?msg=${encodeURIComponent(`Commande ${detail.order.number} supprimée définitivement.`)}`,
    303
  );
};
