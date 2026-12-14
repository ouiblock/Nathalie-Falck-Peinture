import type { EmailLang } from './gallery-emails';

export type EditableEmailStage = 'created' | 'paid' | 'preparing' | 'shipped' | 'delivered';

export interface StageOverride {
  subject?: string;
  badge?: string;
  headline?: string;
  intro?: string;
  detail?: string;
  closing?: string;
}

export interface LangEmailOverrides {
  signOff?: string;
  created?: StageOverride;
  paid?: StageOverride;
  preparing?: StageOverride;
  shipped?: StageOverride;
  delivered?: StageOverride;
}

export type EmailTemplateOverrides = Partial<Record<EmailLang, LangEmailOverrides>>;

export const EDITABLE_STAGES: Array<{ key: EditableEmailStage; label: string }> = [
  { key: 'created', label: '1. Commande enregistrée (+ code de suivi)' },
  { key: 'paid', label: '2. Bonne réception de paiement' },
  { key: 'preparing', label: '3. En préparation à l’atelier' },
  { key: 'shipped', label: '4. Expédiée avec assurance' },
  { key: 'delivered', label: '5. Livrée (+ entretien & photo)' },
];

export async function getEmailTemplateOverrides(db: D1Database): Promise<EmailTemplateOverrides> {
  const row = await db
    .prepare("SELECT value FROM settings WHERE key = 'email_templates_json' LIMIT 1")
    .first<{ value: string }>()
    .catch(() => null);
  if (!row?.value) return {};
  try {
    const parsed = JSON.parse(row.value) as EmailTemplateOverrides;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function applyOrderToken(template: string, orderNumber: string): string {
  return template.replaceAll('{orderNumber}', orderNumber);
}
