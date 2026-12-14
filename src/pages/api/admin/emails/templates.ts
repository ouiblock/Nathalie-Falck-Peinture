import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { recordAdminAudit } from '@/lib/audit';
import {
  EDITABLE_STAGES,
  getEmailTemplateOverrides,
  type LangEmailOverrides,
  type StageOverride,
} from '@/lib/mail/templates/overrides';

export const POST: APIRoute = async ({ request, locals, redirect }) => {
  const form = await request.formData();
  const action = String(form.get('action') ?? 'save');
  const lang = String(form.get('lang') ?? 'fr') === 'en' ? 'en' : 'fr';
  const now = new Date().toISOString();

  if (action === 'reset') {
    const current = await getEmailTemplateOverrides(env.DB);
    delete current[lang];
    await env.DB.prepare(
      `INSERT INTO settings (key, value, updated_at) VALUES ('email_templates_json', ?1, ?2)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
    )
      .bind(JSON.stringify(current), now)
      .run();

    await recordAdminAudit(env.DB, {
      actor: locals.admin?.email ?? 'admin',
      action: 'emails.templates_reset',
      entity: 'settings',
      entityId: `email_templates_${lang}`,
      payload: { lang },
    });

    return redirect(
      `/admin/emails/templates?lang=${lang}&msg=${encodeURIComponent(`Trames ${lang.toUpperCase()} réinitialisées aux textes d’origine.`)}`,
      303
    );
  }

  const bccEmail = String(form.get('artist_email') ?? '').trim();
  const current = await getEmailTemplateOverrides(env.DB);

  const langBlock: LangEmailOverrides = {};
  const signOff = String(form.get('signOff') ?? '').trim();
  if (signOff) langBlock.signOff = signOff;

  for (const stage of EDITABLE_STAGES) {
    const block: StageOverride = {};
    for (const field of ['subject', 'badge', 'headline', 'intro', 'detail', 'closing'] as const) {
      const val = String(form.get(`${stage.key}_${field}`) ?? '').trim();
      if (val) block[field] = val;
    }
    if (Object.keys(block).length > 0) {
      langBlock[stage.key] = block;
    }
  }

  current[lang] = langBlock;

  const statements = [
    env.DB.prepare(
      `INSERT INTO settings (key, value, updated_at) VALUES ('email_templates_json', ?1, ?2)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
    ).bind(JSON.stringify(current), now),
  ];

  if (bccEmail && bccEmail.includes('@')) {
    statements.push(
      env.DB.prepare(
        `INSERT INTO settings (key, value, updated_at) VALUES ('artist_email', ?1, ?2)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
      ).bind(bccEmail, now)
    );
  }

  await env.DB.batch(statements);

  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: 'emails.templates_update',
    entity: 'settings',
    entityId: `email_templates_${lang}`,
    payload: { lang, hasBcc: Boolean(bccEmail) },
  });

  return redirect(
    `/admin/emails/templates?lang=${lang}&msg=${encodeURIComponent(`Trames ${lang.toUpperCase()} et paramètres CCI enregistrés.`)}`,
    303
  );
};
