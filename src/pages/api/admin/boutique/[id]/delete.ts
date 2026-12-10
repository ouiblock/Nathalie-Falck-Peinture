import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { recordAdminAudit } from '@/lib/audit';
import { extractPortfolioMediaId } from '@/lib/portfolio-upload';
import { getShopProduct } from '@/lib/shop';

export const prerender = false;

export const POST: APIRoute = async ({ params, locals, redirect }) => {
  const id = params.id ?? '';
  const product = await getShopProduct(env.DB, id);
  if (!product) {
    return redirect('/admin/boutique', 303);
  }

  const statements: D1PreparedStatement[] = [
    env.DB.prepare('DELETE FROM shop_products WHERE id = ?1').bind(id),
  ];
  const mediaId = extractPortfolioMediaId(product.image_src);
  if (mediaId) {
    statements.push(env.DB.prepare('DELETE FROM portfolio_media WHERE id = ?1').bind(mediaId));
  }
  await env.DB.batch(statements);

  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: 'shop_product.delete',
    entity: 'shop_product',
    entityId: id,
    payload: { title: product.title },
  });

  return redirect(`/admin/boutique?msg=${encodeURIComponent(`Produit « ${product.title} » supprimé.`)}`, 303);
};
