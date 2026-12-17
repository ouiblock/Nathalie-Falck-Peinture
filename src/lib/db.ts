import type { ArtworkFormat, ArtworkInput, ArtworkStatus, OrderStatus } from '@/lib/schemas';

export interface ArtworkRow {
  id: string;
  slug: string;
  title: string;
  year: string;
  technique: string;
  width_cm: number | null;
  height_cm: number | null;
  diameter_cm: number | null;
  format: ArtworkFormat;
  price_cents: number;
  stock_quantity?: number;
  currency: string;
  status: ArtworkStatus;
  description: string;
  created_at: string;
  updated_at: string;
  primary_image?: string | null;
  primary_alt?: string | null;
}

export interface ArtworkImageRow {
  id: string;
  artwork_id: string;
  r2_key: string;
  alt: string;
  position: number;
  created_at: string;
}

export interface OrderSummaryRow {
  id: string;
  number: string;
  status: OrderStatus;
  payment_method: 'stripe' | 'paypal' | 'transfer';
  subtotal_cents: number;
  shipping_cents: number;
  vat_cents: number;
  total_cents: number;
  currency: string;
  shipping_name: string;
  shipping_address: string;
  shipping_postal_code: string;
  shipping_city: string;
  shipping_country: string;
  notes: string;
  client_lang?: string;
  created_at: string;
  updated_at: string;
  customer_email: string;
  customer_name: string;
}

export interface OrderItemRow {
  id: string;
  order_id: string;
  artwork_id: string;
  title_snapshot: string;
  price_cents: number;
}

export interface InvoiceRow {
  id: string;
  number: string;
  order_id: string;
  issued_at: string;
  subtotal_ht_cents: number;
  vat_cents: number;
  total_ttc_cents: number;
  vat_rate_bp: number;
  currency: string;
  r2_key: string | null;
  sent_at: string | null;
  created_at: string;
  order_number?: string;
  customer_name?: string;
  customer_email?: string;
}

export interface ShipmentRow {
  id: string;
  order_id: string;
  carrier: string;
  tracking_number: string;
  shipped_at: string;
  created_at: string;
}

export interface FaqItemRow {
  id: string;
  question: string;
  answer: string;
  position: number;
  published: number;
  icon: string;
  featured: number;
  created_at: string;
  updated_at: string;
}

export async function listFaqItems(db: D1Database, onlyPublished = false): Promise<FaqItemRow[]> {
  const sql = onlyPublished
    ? 'SELECT * FROM faq_items WHERE published = 1 ORDER BY featured DESC, position ASC, created_at ASC'
    : 'SELECT * FROM faq_items ORDER BY featured DESC, position ASC, created_at ASC';
  const { results } = await db.prepare(sql).all<FaqItemRow>();
  return results.map((row) => ({
    ...row,
    icon: row.icon || 'spark',
    featured: Number(row.featured ?? 0),
  }));
}

export interface BlogPostRow {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  cover_r2_key: string | null;
  cover_alt: string;
  seo_title: string;
  seo_description: string;
  status: 'draft' | 'published';
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export async function listBlogPosts(db: D1Database, onlyPublished = false): Promise<BlogPostRow[]> {
  const sql = onlyPublished
    ? "SELECT * FROM blog_posts WHERE status = 'published' ORDER BY published_at DESC, created_at DESC"
    : 'SELECT * FROM blog_posts ORDER BY created_at DESC';
  const { results } = await db.prepare(sql).all<BlogPostRow>();
  return results;
}

export async function getBlogPostById(db: D1Database, id: string): Promise<BlogPostRow | null> {
  return db.prepare('SELECT * FROM blog_posts WHERE id = ?1').bind(id).first<BlogPostRow>();
}

export async function getBlogPostBySlug(db: D1Database, slug: string): Promise<BlogPostRow | null> {
  return db
    .prepare("SELECT * FROM blog_posts WHERE slug = ?1 AND status = 'published'")
    .bind(slug)
    .first<BlogPostRow>();
}

export async function listArtworks(db: D1Database, status?: ArtworkStatus): Promise<ArtworkRow[]> {
  const query = status
    ? `SELECT a.*, (SELECT r2_key FROM artwork_images WHERE artwork_id = a.id ORDER BY position ASC LIMIT 1) AS primary_image,
         (SELECT alt FROM artwork_images WHERE artwork_id = a.id ORDER BY position ASC LIMIT 1) AS primary_alt
       FROM artworks a WHERE a.status = ?1 ORDER BY a.created_at DESC`
    : `SELECT a.*, (SELECT r2_key FROM artwork_images WHERE artwork_id = a.id ORDER BY position ASC LIMIT 1) AS primary_image,
         (SELECT alt FROM artwork_images WHERE artwork_id = a.id ORDER BY position ASC LIMIT 1) AS primary_alt
       FROM artworks a ORDER BY a.created_at DESC`;

  const stmt = status ? db.prepare(query).bind(status) : db.prepare(query);
  const { results } = await stmt.all<ArtworkRow>();
  return results;
}

export async function getArtworkById(db: D1Database, id: string): Promise<ArtworkRow | null> {
  return db.prepare('SELECT * FROM artworks WHERE id = ?1').bind(id).first<ArtworkRow>();
}

export async function listArtworkImages(db: D1Database, artworkId: string): Promise<ArtworkImageRow[]> {
  const { results } = await db
    .prepare('SELECT * FROM artwork_images WHERE artwork_id = ?1 ORDER BY position ASC, created_at ASC')
    .bind(artworkId)
    .all<ArtworkImageRow>();
  return results;
}

export async function createArtwork(db: D1Database, input: ArtworkInput): Promise<string> {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  await db
    .prepare(
      `INSERT INTO artworks (id, slug, title, year, technique, width_cm, height_cm, diameter_cm, format, price_cents, stock_quantity, currency, status, description, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, 'EUR', ?12, ?13, ?14, ?15)`
    )
    .bind(
      id,
      input.slug,
      input.title,
      input.year,
      input.technique,
      input.width_cm ?? null,
      input.height_cm ?? null,
      input.diameter_cm ?? null,
      input.format,
      input.price_cents,
      input.stock_quantity ?? 1,
      input.status,
      input.description,
      now,
      now
    )
    .run();
  return id;
}

export async function updateArtwork(db: D1Database, id: string, input: ArtworkInput): Promise<void> {
  const now = new Date().toISOString();
  await db
    .prepare(
      `UPDATE artworks
       SET slug = ?2, title = ?3, year = ?4, technique = ?5, width_cm = ?6, height_cm = ?7, diameter_cm = ?8,
           format = ?9, price_cents = ?10, stock_quantity = ?11, status = ?12, description = ?13, updated_at = ?14
       WHERE id = ?1`
    )
    .bind(
      id,
      input.slug,
      input.title,
      input.year,
      input.technique,
      input.width_cm ?? null,
      input.height_cm ?? null,
      input.diameter_cm ?? null,
      input.format,
      input.price_cents,
      input.stock_quantity ?? 1,
      input.status,
      input.description,
      now
    )
    .run();
}

export async function addArtworkImage(
  db: D1Database,
  artworkId: string,
  r2Key: string,
  alt: string
): Promise<string> {
  const id = crypto.randomUUID();
  const posRow = await db
    .prepare('SELECT COALESCE(MAX(position), -1) + 1 AS next_pos FROM artwork_images WHERE artwork_id = ?1')
    .bind(artworkId)
    .first<{ next_pos: number }>();
  await db
    .prepare(
      'INSERT INTO artwork_images (id, artwork_id, r2_key, alt, position, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)'
    )
    .bind(id, artworkId, r2Key, alt, posRow?.next_pos ?? 0, new Date().toISOString())
    .run();
  return id;
}

export async function listOrders(db: D1Database, status?: OrderStatus): Promise<OrderSummaryRow[]> {
  const base = `SELECT o.*, c.email AS customer_email, c.full_name AS customer_name
    FROM orders o JOIN customers c ON c.id = o.customer_id`;
  const sql = status ? `${base} WHERE o.status = ?1 ORDER BY o.created_at DESC` : `${base} ORDER BY o.created_at DESC`;
  const stmt = status ? db.prepare(sql).bind(status) : db.prepare(sql);
  const { results } = await stmt.all<OrderSummaryRow>();
  return results;
}

export async function getOrderDetail(db: D1Database, id: string): Promise<{
  order: OrderSummaryRow;
  items: OrderItemRow[];
  shipments: ShipmentRow[];
  invoices: InvoiceRow[];
} | null> {
  const order = await db
    .prepare(
      `SELECT o.*, c.email AS customer_email, c.full_name AS customer_name
       FROM orders o JOIN customers c ON c.id = o.customer_id WHERE o.id = ?1`
    )
    .bind(id)
    .first<OrderSummaryRow>();
  if (!order) return null;

  const [items, shipments, invoices] = await Promise.all([
    db.prepare('SELECT * FROM order_items WHERE order_id = ?1').bind(id).all<OrderItemRow>(),
    db.prepare('SELECT * FROM shipments WHERE order_id = ?1 ORDER BY created_at DESC').bind(id).all<ShipmentRow>(),
    db.prepare('SELECT * FROM invoices WHERE order_id = ?1 ORDER BY issued_at DESC').bind(id).all<InvoiceRow>(),
  ]);

  return {
    order,
    items: items.results,
    shipments: shipments.results,
    invoices: invoices.results,
  };
}

export async function listInvoices(db: D1Database): Promise<InvoiceRow[]> {
  const { results } = await db
    .prepare(
      `SELECT i.*, o.number AS order_number, c.full_name AS customer_name, c.email AS customer_email
       FROM invoices i
       JOIN orders o ON o.id = i.order_id
       JOIN customers c ON c.id = o.customer_id
       ORDER BY i.issued_at DESC`
    )
    .all<InvoiceRow>();
  return results;
}

export async function getInvoiceById(db: D1Database, id: string): Promise<InvoiceRow | null> {
  return db
    .prepare(
      `SELECT i.*, o.number AS order_number, c.full_name AS customer_name, c.email AS customer_email
       FROM invoices i
       JOIN orders o ON o.id = i.order_id
       JOIN customers c ON c.id = o.customer_id
       WHERE i.id = ?1`
    )
    .bind(id)
    .first<InvoiceRow>();
}

export async function getSettingsMap(db: D1Database): Promise<Record<string, string>> {
  const { results } = await db.prepare('SELECT key, value FROM settings').all<{ key: string; value: string }>();
  const map: Record<string, string> = {};
  for (const row of results) {
    map[row.key] = row.value;
  }
  return map;
}

export async function getDashboardKpis(db: D1Database): Promise<{
  availableArtworks: number;
  pendingOrders: number;
  monthRevenueCents: number;
  invoicesCount: number;
}> {
  const monthPrefix = new Date().toISOString().slice(0, 7);
  const [avail, pending, revenue, inv] = await Promise.all([
    db.prepare("SELECT COUNT(*) AS cnt FROM artworks WHERE status = 'available'").first<{ cnt: number }>(),
    db
      .prepare("SELECT COUNT(*) AS cnt FROM orders WHERE status IN ('awaiting_transfer', 'payment_mismatch', 'paid', 'preparing')")
      .first<{ cnt: number }>(),
    db
      .prepare(
        "SELECT COALESCE(SUM(total_cents), 0) AS total FROM orders WHERE status IN ('paid', 'preparing', 'shipped', 'delivered', 'completed') AND created_at LIKE ?1"
      )
      .bind(`${monthPrefix}%`)
      .first<{ total: number }>(),
    db.prepare('SELECT COUNT(*) AS cnt FROM invoices').first<{ cnt: number }>(),
  ]);

  return {
    availableArtworks: avail?.cnt ?? 0,
    pendingOrders: pending?.cnt ?? 0,
    monthRevenueCents: revenue?.total ?? 0,
    invoicesCount: inv?.cnt ?? 0,
  };
}
