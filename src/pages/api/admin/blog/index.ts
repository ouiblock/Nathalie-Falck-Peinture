import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { uploadArtworkImageToR2 } from '@/lib/admin-form';
import { recordAdminAudit } from '@/lib/audit';
import { blogPostInputSchema, slugify } from '@/lib/schemas';

export const POST: APIRoute = async ({ request, locals, redirect }) => {
  const form = await request.formData();
  const title = String(form.get('title') ?? '');
  const rawSlug = String(form.get('slug') ?? '').trim();
  const status = String(form.get('status') ?? 'draft') === 'published' ? 'published' : 'draft';

  const parsed = blogPostInputSchema.safeParse({
    title,
    slug: rawSlug || slugify(title),
    excerpt: String(form.get('excerpt') ?? ''),
    content: String(form.get('content') ?? ''),
    cover_alt: String(form.get('cover_alt') ?? ''),
    seo_title: String(form.get('seo_title') ?? ''),
    seo_description: String(form.get('seo_description') ?? ''),
    status,
  });

  if (!parsed.success) {
    const err = parsed.error.issues.map((i) => i.message).join(' · ');
    return redirect(`/admin/blog/new?error=${encodeURIComponent(err)}`, 303);
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const publishedAt = parsed.data.status === 'published' ? now : null;

  let coverKey: string | null = null;
  const coverFile = form.get('cover');
  if (coverFile instanceof File && coverFile.size > 0) {
    const uploaded = await uploadArtworkImageToR2(env.MEDIA, `blog-${id}`, coverFile);
    if ('key' in uploaded) {
      coverKey = uploaded.key;
    }
  }

  try {
    await env.DB.prepare(
      `INSERT INTO blog_posts (id, slug, title, excerpt, content, cover_r2_key, cover_alt, seo_title, seo_description, status, published_at, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13)`
    )
      .bind(
        id,
        parsed.data.slug,
        parsed.data.title,
        parsed.data.excerpt,
        parsed.data.content,
        coverKey,
        parsed.data.cover_alt || parsed.data.title,
        parsed.data.seo_title || parsed.data.title,
        parsed.data.seo_description || parsed.data.excerpt,
        parsed.data.status,
        publishedAt,
        now,
        now
      )
      .run();
  } catch (err) {
    const msg = err instanceof Error && err.message.includes('UNIQUE')
      ? 'Ce slug existe déjà.'
      : 'Erreur lors de la création de l’article.';
    return redirect(`/admin/blog/new?error=${encodeURIComponent(msg)}`, 303);
  }

  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: 'blog.create',
    entity: 'blog_post',
    entityId: id,
    payload: { title: parsed.data.title, status: parsed.data.status },
  });

  return redirect(`/admin/blog/${id}?saved=1`, 303);
};
