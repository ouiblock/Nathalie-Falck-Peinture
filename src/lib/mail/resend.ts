import type { MailProvider, SendMailInput, SendMailResult } from './provider';

export class ResendMailProvider implements MailProvider {
  private readonly apiKey: string | undefined;
  private readonly from: string;
  private readonly fetchImpl: typeof fetch;

  constructor(options: { apiKey?: string; from: string; fetchImpl?: typeof fetch }) {
    this.apiKey = options.apiKey;
    this.from = options.from;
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
        subject: input.subject,
        html: input.html,
        text: input.text,
        ...(input.replyTo ? { reply_to: input.replyTo } : {}),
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
