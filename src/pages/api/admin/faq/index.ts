import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { recordAdminAudit } from '@/lib/audit';
import { normalizeFaqIconKey } from '@/lib/faq-icons';
import { faqInputSchema } from '@/lib/schemas';

export const POST: APIRoute = async ({ request, locals, redirect }) => {
  const form = await request.formData();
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

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  await env.DB.prepare(
    'INSERT INTO faq_items (id, question, answer, position, published, icon, featured, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)'
  )
    .bind(
      id,
      parsed.data.question,
      parsed.data.answer,
      parsed.data.position,
      parsed.data.published ? 1 : 0,
      parsed.data.icon,
      parsed.data.featured ? 1 : 0,
      now,
      now
    )
    .run();

  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: 'faq.create',
    entity: 'faq_item',
    entityId: id,
    payload: { question: parsed.data.question, icon: parsed.data.icon, featured: parsed.data.featured },
  });

  return redirect(`/admin/faq?msg=${encodeURIComponent('Question ajoutée à la FAQ.')}`, 303);
};
