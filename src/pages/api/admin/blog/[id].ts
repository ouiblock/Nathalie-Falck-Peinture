import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { uploadArtworkImageToR2 } from '@/lib/admin-form';
import { recordAdminAudit } from '@/lib/audit';
import { getBlogPostById } from '@/lib/db';
import { blogPostInputSchema, slugify } from '@/lib/schemas';

export const POST: APIRoute = async ({ params, request, locals, redirect }) => {
  const id = params.id ?? '';
  const existing = await getBlogPostById(env.DB, id);
  if (!existing) {
    return redirect('/admin/blog', 303);
  }

  const form = await request.formData();
  const intent = String(form.get('intent') ?? 'update');
  if (intent === 'delete') {
    await env.DB.prepare('DELETE FROM blog_posts WHERE id = ?1').bind(id).run();
    await recordAdminAudit(env.DB, {
      actor: locals.admin?.email ?? 'admin',
      action: 'blog.delete',
      entity: 'blog_post',
      entityId: id,
    });
    return redirect('/admin/blog', 303);
  }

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
    return redirect(`/admin/blog/${id}?error=${encodeURIComponent(err)}`, 303);
  }

  let coverKey = existing.cover_r2_key;
  const coverFile = form.get('cover');
  if (coverFile instanceof File && coverFile.size > 0) {
    const uploaded = await uploadArtworkImageToR2(env.MEDIA, `blog-${id}`, coverFile);
    if ('key' in uploaded) {
      coverKey = uploaded.key;
    }
  }

  const now = new Date().toISOString();
  const publishedAt =
    parsed.data.status === 'published' ? existing.published_at ?? now : existing.published_at;

  await env.DB.prepare(
    `UPDATE blog_posts
     SET slug = ?2, title = ?3, excerpt = ?4, content = ?5, cover_r2_key = ?6, cover_alt = ?7,
         seo_title = ?8, seo_description = ?9, status = ?10, published_at = ?11, updated_at = ?12
     WHERE id = ?1`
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
      now
    )
    .run();

  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: 'blog.update',
    entity: 'blog_post',
    entityId: id,
    payload: { title: parsed.data.title, status: parsed.data.status },
  });

  return redirect(`/admin/blog/${id}?saved=1`, 303);
};
