import type { MailProvider, SendMailInput, SendMailResult } from './provider';

export const DEFAULT_MAIL_FROM = 'Atelier Nathalie Falck <noreply@nathaliefalck.fr>';

export function normalizeMailFrom(raw?: string | null): string {
  const trimmed = String(raw ?? '').trim();
  if (!trimmed) return DEFAULT_MAIL_FROM;
  if (trimmed.includes('<')) return trimmed;
  return `Atelier Nathalie Falck <${trimmed}>`;
}

export class ResendMailProvider implements MailProvider {
  private readonly apiKey: string | undefined;
  private readonly from: string;
  private readonly defaultBcc: string | undefined;
  private readonly defaultReplyTo: string | undefined;
  private readonly fetchImpl: typeof fetch;

  constructor(options: {
    apiKey?: string;
    from: string;
    defaultBcc?: string;
    defaultReplyTo?: string;
    fetchImpl?: typeof fetch;
  }) {
    this.apiKey = options.apiKey;
    this.from = options.from;
    this.defaultBcc = options.defaultBcc?.trim() || undefined;
    this.defaultReplyTo = options.defaultReplyTo?.trim() || undefined;
    this.fetchImpl = options.fetchImpl ?? ((...args) => globalThis.fetch(...args));
  }

  async send(input: SendMailInput): Promise<SendMailResult> {
    if (!this.apiKey) {
      return {
        provider: 'resend',
        status: 'skipped',
        error: 'RESEND_API_KEY manquante',
      };
    }

    const toLower = input.to.trim().toLowerCase();
    const rawBcc = input.bcc !== undefined
      ? (Array.isArray(input.bcc) ? input.bcc : [input.bcc])
      : (this.defaultBcc ? [this.defaultBcc] : []);
    const bccList = Array.from(
      new Set(
        rawBcc
          .map((e) => e.trim())
          .filter((e) => e.length > 3 && e.toLowerCase() !== toLower)
      )
    );
    const replyTo = (input.replyTo ?? this.defaultReplyTo)?.trim();

    const doFetch = this.fetchImpl;
    const res = await doFetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: this.from,
        to: [input.to],
        ...(bccList.length > 0 ? { bcc: bccList } : {}),
        subject: input.subject,
        html: input.html,
        text: input.text,
        ...(replyTo ? { reply_to: replyTo } : {}),
      }),
    });

    if (!res.ok) {
      const errorText = await res.text().catch(() => '');
      return {
        provider: 'resend',
        status: 'failed',
        error: `Resend HTTP ${res.status}: ${errorText.slice(0, 300)}`,
      };
    }

    const data = (await res.json().catch(() => ({}))) as { id?: string };
    return {
      provider: 'resend',
      providerId: data.id,
      status: 'sent',
    };
  }
}

export async function resolveArtistCopyEmail(
  db: D1Database,
  envObj: { MAIL_BCC?: string; ARTIST_EMAIL?: string }
): Promise<string | undefined> {
  if (envObj.MAIL_BCC?.trim()) return envObj.MAIL_BCC.trim();
  const row = await db
    .prepare("SELECT value FROM settings WHERE key = 'artist_email' LIMIT 1")
    .first<{ value: string }>()
    .catch(() => null);
  const candidate = row?.value?.trim() || envObj.ARTIST_EMAIL?.trim();
  return candidate || undefined;
}

export async function createAtelierMailProvider(
  db: D1Database,
  envObj: { RESEND_API_KEY?: string; MAIL_FROM?: string; MAIL_BCC?: string; ARTIST_EMAIL?: string }
): Promise<ResendMailProvider> {
  const artistEmail = await resolveArtistCopyEmail(db, envObj);
  return new ResendMailProvider({
    apiKey: envObj.RESEND_API_KEY,
    from: normalizeMailFrom(envObj.MAIL_FROM),
    defaultBcc: artistEmail,
    defaultReplyTo: artistEmail,
  });
}

export async function logEmailAttempt(
  db: D1Database,
  params: {
    to: string;
    template: string;
    subject: string;
    result: SendMailResult;
    orderId?: string;
  }
): Promise<void> {
  await db
    .prepare(
      'INSERT INTO emails_log (id, to_email, template, subject, provider, provider_id, status, error, order_id, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)'
    )
    .bind(
      crypto.randomUUID(),
      params.to,
      params.template,
      params.subject,
      params.result.provider,
      params.result.providerId ?? null,
      params.result.status,
      params.result.error ?? null,
      params.orderId ?? null,
      new Date().toISOString()
    )
    .run();
}
