export function parseOptionalFloat(value: FormDataEntryValue | null): number | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
}

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
};

const MAX_IMAGE_BYTES = 15 * 1024 * 1024;

export async function uploadArtworkImageToR2(
  bucket: R2Bucket | undefined,
  artworkId: string,
  file: File
): Promise<{ key: string } | { error: string }> {
  if (!bucket) {
    return { error: 'Le stockage R2 (MEDIA) n’est pas encore activé sur Cloudflare.' };
  }
  const ext = ALLOWED_IMAGE_TYPES[file.type];
  if (!ext) {
    return { error: 'Format image non supporté (JPG, PNG, WebP ou AVIF requis).' };
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
    return { error: 'Taille de fichier invalide (15 Mo maximum).' };
  }
  const key = `artworks/${artworkId}/${crypto.randomUUID()}.${ext}`;
  const buffer = await file.arrayBuffer();
  await bucket.put(key, buffer, {
    httpMetadata: { contentType: file.type },
  });
  return { key };
}
