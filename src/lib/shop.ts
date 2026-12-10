export type ShopCategory = 'editions' | 'objets';
export type ShopStatus = 'coming_soon' | 'available' | 'sold_out' | 'hidden';

export interface ShopProduct {
  id: string;
  slug: string;
  title: string;
  category: ShopCategory;
  subtitle: string;
  description: string;
  price_cents: number;
  status: ShopStatus;
  made_to_order: boolean;
  non_contractual_photo: boolean;
  image_src: string;
  position: number;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

interface RawShopProduct {
  id: string;
  slug: string;
  title: string;
  category: ShopCategory;
  subtitle: string;
  description: string;
  price_cents: number;
  status: ShopStatus;
  made_to_order: number;
  non_contractual_photo: number;
  image_src: string;
  position: number;
  is_demo: number;
  created_at: string;
  updated_at: string;
}

function hydrate(row: RawShopProduct): ShopProduct {
  return {
    ...row,
    made_to_order: row.made_to_order === 1,
    non_contractual_photo: row.non_contractual_photo === 1,
    is_demo: row.is_demo === 1,
  };
}

export async function listShopProducts(
  db: D1Database,
  options: { includeHidden?: boolean } = {}
): Promise<ShopProduct[]> {
  const sql = options.includeHidden
    ? 'SELECT * FROM shop_products ORDER BY position ASC, created_at ASC'
    : "SELECT * FROM shop_products WHERE status != 'hidden' ORDER BY position ASC, created_at ASC";
  const res = await db.prepare(sql).all<RawShopProduct>();
  return (res.results ?? []).map(hydrate);
}

export async function getShopProduct(db: D1Database, id: string): Promise<ShopProduct | null> {
  const row = await db.prepare('SELECT * FROM shop_products WHERE id = ?1 LIMIT 1').bind(id).first<RawShopProduct>();
  return row ? hydrate(row) : null;
}

export async function nextShopPosition(db: D1Database): Promise<number> {
  const row = await db
    .prepare('SELECT COALESCE(MAX(position), 0) AS max_pos FROM shop_products')
    .first<{ max_pos: number }>();
  return (row?.max_pos ?? 0) + 1;
}
