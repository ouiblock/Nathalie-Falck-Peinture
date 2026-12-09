const ALLOWED_PORTFOLIO_TYPES: Record<string, string> = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/png': 'png',
};

const MAX_PORTFOLIO_IMAGE_BYTES = 900 * 1024;

export async function uploadPortfolioImage(
  db: D1Database,
  mediaBucket: R2Bucket | undefined,
  workId: string,
  file: File
): Promise<{ src: string } | { error: string }> {
  const ext = ALLOWED_PORTFOLIO_TYPES[file.type];
  if (!ext) {
    return { error: 'Format non supporté (WebP, JPEG ou PNG requis).' };
  }
  if (file.size <= 0 || file.size > MAX_PORTFOLIO_IMAGE_BYTES) {
    return { error: 'Image trop lourde (900 Ko maximum après compression).' };
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  if (mediaBucket) {
    const key = `portfolio/${workId}/${id}.${ext}`;
    await mediaBucket.put(key, bytes, {
      httpMetadata: { contentType: file.type },
    });
    return { src: `/media/${key}` };
  }

  await db
    .prepare('INSERT INTO portfolio_media (id, content_type, data, created_at) VALUES (?1, ?2, ?3, ?4)')
    .bind(id, file.type, bytes, now)
    .run();

  return { src: `/media/portfolio/${id}` };
}

export function extractPortfolioMediaId(src: string): string | null {
  if (!src.startsWith('/media/portfolio/')) return null;
  const id = src.slice('/media/portfolio/'.length).trim();
  return id || null;
}
