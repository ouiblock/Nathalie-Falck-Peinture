export type PortfolioAvailability = 'available' | 'private' | 'exhibited';

export interface PortfolioImage {
  id: string;
  work_id: string;
  src: string;
  alt: string;
  position: number;
  created_at: string;
}

export interface PortfolioWork {
  id: string;
  slug: string;
  title: string;
  series: string;
  year: string;
  technique: string;
  dimensions: string;
  availability: PortfolioAvailability;
  price_on_request: boolean;
  description: string;
  position: number;
  visible: boolean;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
  images: PortfolioImage[];
}

interface RawPortfolioWork {
  id: string;
  slug: string;
  title: string;
  series: string;
  year: string;
  technique: string;
  dimensions: string;
  availability: PortfolioAvailability;
  price_on_request: number;
  description: string;
  position: number;
  visible: number;
  is_demo: number;
  created_at: string;
  updated_at: string;
}

function hydrateWork(row: RawPortfolioWork, images: PortfolioImage[]): PortfolioWork {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    series: row.series,
    year: row.year,
    technique: row.technique,
    dimensions: row.dimensions,
    availability: row.availability,
    price_on_request: row.price_on_request === 1,
    description: row.description,
    position: row.position,
    visible: row.visible === 1,
    is_demo: row.is_demo === 1,
    created_at: row.created_at,
    updated_at: row.updated_at,
    images,
  };
}

export async function listPortfolio(
  db: D1Database,
  options: { includeHidden?: boolean } = {}
): Promise<PortfolioWork[]> {
  const includeHidden = options.includeHidden ?? false;
  const worksQuery = includeHidden
    ? 'SELECT * FROM portfolio_works ORDER BY position ASC, created_at ASC'
    : 'SELECT * FROM portfolio_works WHERE visible = 1 ORDER BY position ASC, created_at ASC';

  const [worksRes, imagesRes] = await Promise.all([
    db.prepare(worksQuery).all<RawPortfolioWork>(),
    db.prepare('SELECT * FROM portfolio_images ORDER BY position ASC, created_at ASC').all<PortfolioImage>(),
  ]);

  const byWork = new Map<string, PortfolioImage[]>();
  for (const img of imagesRes.results ?? []) {
    const arr = byWork.get(img.work_id) ?? [];
    arr.push(img);
    byWork.set(img.work_id, arr);
  }

  return (worksRes.results ?? []).map((w) => hydrateWork(w, byWork.get(w.id) ?? []));
}

export async function getPortfolioWork(db: D1Database, id: string): Promise<PortfolioWork | null> {
  const [workRes, imagesRes] = await Promise.all([
    db.prepare('SELECT * FROM portfolio_works WHERE id = ?1 LIMIT 1').bind(id).first<RawPortfolioWork>(),
    db
      .prepare('SELECT * FROM portfolio_images WHERE work_id = ?1 ORDER BY position ASC, created_at ASC')
      .bind(id)
      .all<PortfolioImage>(),
  ]);

  if (!workRes) return null;
  return hydrateWork(workRes, imagesRes.results ?? []);
}

export async function nextPortfolioPosition(db: D1Database): Promise<number> {
  const row = await db
    .prepare('SELECT COALESCE(MAX(position), 0) AS max_pos FROM portfolio_works')
    .first<{ max_pos: number }>();
  return (row?.max_pos ?? 0) + 1;
}

export async function reorderPortfolioWork(
  db: D1Database,
  id: string,
  direction: 'up' | 'down'
): Promise<boolean> {
  const res = await db
    .prepare('SELECT id, position FROM portfolio_works ORDER BY position ASC, created_at ASC')
    .all<{ id: string; position: number }>();
  const rows = res.results ?? [];
  const idx = rows.findIndex((r) => r.id === id);
  if (idx === -1) return false;

  const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (swapIdx < 0 || swapIdx >= rows.length) return false;

  const current = rows[idx];
  const neighbor = rows[swapIdx];
  const now = new Date().toISOString();

  // Ensure distinct positions even if two items shared the same position value
  const posCurrent = neighbor.position === current.position ? (direction === 'up' ? current.position - 1 : current.position + 1) : neighbor.position;
  const posNeighbor = current.position;

  await db.batch([
    db.prepare('UPDATE portfolio_works SET position = ?1, updated_at = ?2 WHERE id = ?3').bind(posCurrent, now, current.id),
    db.prepare('UPDATE portfolio_works SET position = ?1, updated_at = ?2 WHERE id = ?3').bind(posNeighbor, now, neighbor.id),
  ]);
  return true;
}
