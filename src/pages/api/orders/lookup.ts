import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { constantTimeEqual, sha256Hex } from '@/lib/security/crypto';

export const prerender = false;

const LookupSchema = z.object({
  order_number: z.string().trim().min(4).max(40),
  access_code: z.string().trim().min(6).max(40),
});

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

const GENERIC_ERROR = 'Numéro de commande ou code d’accès invalide.';

const STATUS_LABELS: Record<string, string> = {
  pending_payment: 'En attente de règlement',
  awaiting_transfer: 'En attente de virement bancaire',
  payment_mismatch: 'Vérification du règlement en cours',
  paid: 'Règlement confirmé',
  preparing: 'En préparation / réalisation à l’atelier',
  shipped: 'Expédiée',
  delivered: 'Livrée',
  completed: 'Terminée',
  cancelled: 'Annulée',
  refunded: 'Remboursée',
};

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json().catch(() => null);
  const parsed = LookupSchema.safeParse(body);
  if (!parsed.success) {
    return json({ error: GENERIC_ERROR }, 400);
  }

  const orderNumber = parsed.data.order_number.toUpperCase();
  const providedHash = await sha256Hex(parsed.data.access_code);

  const order = await env.DB.prepare(
    `SELECT o.id, o.number, o.status, o.payment_method, o.shipping_name, o.shipping_address,
            o.shipping_postal_code, o.shipping_city, o.shipping_country, o.notes, o.lookup_code_hash,
            o.created_at, o.updated_at, c.email AS customer_email, c.phone AS customer_phone
     FROM orders o
     JOIN customers c ON c.id = o.customer_id
     WHERE UPPER(o.number) = ?1
     LIMIT 1`
  )
    .bind(orderNumber)
    .first<{
      id: string;
      number: string;
      status: string;
      payment_method: string;
      shipping_name: string;
      shipping_address: string;
      shipping_postal_code: string;
      shipping_city: string;
      shipping_country: string;
      notes: string;
      lookup_code_hash: string | null;
      created_at: string;
      updated_at: string;
      customer_email: string;
      customer_phone: string;
    }>();

  if (!order || !order.lookup_code_hash || !constantTimeEqual(order.lookup_code_hash, providedHash)) {
    return json({ error: GENERIC_ERROR }, 404);
  }

  const [itemsRes, shipmentsRes] = await Promise.all([
    env.DB.prepare('SELECT title_snapshot FROM order_items WHERE order_id = ?1')
      .bind(order.id)
      .all<{ title_snapshot: string }>(),
    env.DB.prepare('SELECT carrier, tracking_number, shipped_at FROM shipments WHERE order_id = ?1 ORDER BY shipped_at DESC')
      .bind(order.id)
      .all<{ carrier: string; tracking_number: string; shipped_at: string }>(),
  ]);

  return json({
    ok: true,
    order: {
      number: order.number,
      status: order.status,
      status_label: STATUS_LABELS[order.status] ?? order.status,
      payment_method: order.payment_method,
      created_at: order.created_at,
      updated_at: order.updated_at,
      notes: order.notes,
      customer: {
        name: order.shipping_name,
        email: order.customer_email,
        phone: order.customer_phone,
        address: order.shipping_address,
        postal_code: order.shipping_postal_code,
        city: order.shipping_city,
        country: order.shipping_country,
      },
      items: (itemsRes.results ?? []).map((i) => i.title_snapshot),
      shipments: shipmentsRes.results ?? [],
    },
  });
};
