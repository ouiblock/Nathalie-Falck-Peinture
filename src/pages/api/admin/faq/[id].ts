import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { recordAdminAudit } from '@/lib/audit';
import { normalizeFaqIconKey } from '@/lib/faq-icons';
import { faqInputSchema } from '@/lib/schemas';

export const POST: APIRoute = async ({ params, request, locals, redirect }) => {
  const id = params.id ?? '';
  const form = await request.formData();
  const intent = String(form.get('intent') ?? 'update');

  if (intent === 'delete') {
    await env.DB.prepare('DELETE FROM faq_items WHERE id = ?1').bind(id).run();
    await recordAdminAudit(env.DB, {
      actor: locals.admin?.email ?? 'admin',
      action: 'faq.delete',
      entity: 'faq_item',
      entityId: id,
    });
    return redirect(`/admin/faq?msg=${encodeURIComponent('Question supprimée.')}`, 303);
  }

  const parsed = faqInputSchema.safeParse({
    question: String(form.get('question') ?? ''),
    answer: String(form.get('answer') ?? ''),
    position: Number(String(form.get('position') ?? '10')),
    published: form.get('published') === '1',
    icon: normalizeFaqIconKey(String(form.get('icon') ?? 'spark')),
    featured: form.get('featured') === '1',
  });

  if (!parsed.success) {
    const err = parsed.error.issues.map((i) => i.message).join(' · ');
    return redirect(`/admin/faq?err=${encodeURIComponent(err)}`, 303);
  }

  const now = new Date().toISOString();
  await env.DB.prepare(
    'UPDATE faq_items SET question = ?2, answer = ?3, position = ?4, published = ?5, icon = ?6, featured = ?7, updated_at = ?8 WHERE id = ?1'
  )
    .bind(
      id,
      parsed.data.question,
      parsed.data.answer,
      parsed.data.position,
      parsed.data.published ? 1 : 0,
      parsed.data.icon,
      parsed.data.featured ? 1 : 0,
      now
    )
    .run();

  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: 'faq.update',
    entity: 'faq_item',
    entityId: id,
    payload: {
      question: parsed.data.question,
      published: parsed.data.published,
      icon: parsed.data.icon,
      featured: parsed.data.featured,
    },
  });

  return redirect(`/admin/faq?msg=${encodeURIComponent('Question mise à jour.')}`, 303);
};
