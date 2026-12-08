import { describe, expect, it, vi } from 'vitest';
import { ResendMailProvider } from '@/lib/mail/resend';

describe('ResendMailProvider', () => {
  it('skips cleanly when API key is missing', async () => {
    const provider = new ResendMailProvider({ from: 'atelier@nathaliefalck.fr' });
    const res = await provider.send({
      to: 'client@exemple.fr',
      subject: 'Test',
      html: '<p>Test</p>',
      text: 'Test',
      template: 'invoice',
    });
    expect(res.status).toBe('skipped');
  });

  it('sends properly formatted JSON request to Resend API', async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: 're_msg_123' }), { status: 200 })
    );

    const provider = new ResendMailProvider({
      apiKey: 're_test_key',
      from: 'Nathalie Falck <atelier@nathaliefalck.fr>',
      fetchImpl: mockFetch as unknown as typeof fetch,
    });

    const res = await provider.send({
      to: 'client@exemple.fr',
      subject: 'Facture F-2026-0001',
      html: '<h1>Facture</h1>',
      text: 'Facture',
      template: 'invoice',
      replyTo: 'nathalie@nathaliefalck.fr',
    });

    expect(res).toEqual({ provider: 'resend', providerId: 're_msg_123', status: 'sent' });
    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toBe('https://api.resend.com/emails');
    expect(init.method).toBe('POST');
    expect(init.headers.Authorization).toBe('Bearer re_test_key');
    const body = JSON.parse(init.body as string);
    expect(body.to).toEqual(['client@exemple.fr']);
    expect(body.reply_to).toBe('nathalie@nathaliefalck.fr');
  });
});
