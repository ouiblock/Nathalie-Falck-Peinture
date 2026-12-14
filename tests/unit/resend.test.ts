import { describe, expect, it, vi } from 'vitest';
import { ResendMailProvider } from '@/lib/mail/resend';
import { renderOrderCreatedEmail, resolveEmailLang } from '@/lib/mail/templates/gallery-emails';

describe('ResendMailProvider', () => {
  it('skips cleanly when API key is missing', async () => {
    const provider = new ResendMailProvider({ from: 'Atelier Nathalie Falck <noreply@nathaliefalck.fr>' });
    const res = await provider.send({
      to: 'client@exemple.fr',
      subject: 'Test',
      html: '<p>Test</p>',
      text: 'Test',
      template: 'invoice',
    });
    expect(res.status).toBe('skipped');
  });

  it('sends properly formatted JSON request with BCC and reply_to to Resend API', async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: 're_msg_123' }), { status: 200 })
    );

    const provider = new ResendMailProvider({
      apiKey: 're_test_key',
      from: 'Atelier Nathalie Falck <noreply@nathaliefalck.fr>',
      defaultBcc: 'nathalie.test@gmail.com',
      defaultReplyTo: 'nathalie.test@gmail.com',
      fetchImpl: mockFetch as unknown as typeof fetch,
    });

    const res = await provider.send({
      to: 'client@exemple.fr',
      subject: 'Facture F-2026-0001',
      html: '<h1>Facture</h1>',
      text: 'Facture',
      template: 'invoice',
    });

    expect(res).toEqual({ provider: 'resend', providerId: 're_msg_123', status: 'sent' });
    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toBe('https://api.resend.com/emails');
    expect(init.method).toBe('POST');
    expect(init.headers.Authorization).toBe('Bearer re_test_key');
    const body = JSON.parse(init.body as string);
    expect(body.from).toBe('Atelier Nathalie Falck <noreply@nathaliefalck.fr>');
    expect(body.to).toEqual(['client@exemple.fr']);
    expect(body.bcc).toEqual(['nathalie.test@gmail.com']);
    expect(body.reply_to).toBe('nathalie.test@gmail.com');
  });

  it('resolves French for fr and defaults to English for international clients, including signature & contact', () => {
    expect(resolveEmailLang('fr')).toBe('fr');
    expect(resolveEmailLang('de')).toBe('en');
    expect(resolveEmailLang('es')).toBe('en');
    expect(resolveEmailLang('ru')).toBe('en');

    const enMail = renderOrderCreatedEmail({
      lang: 'de',
      customerName: 'Anna',
      orderNumber: 'NF-2026-0099',
      items: ['Gaïa Ronde Ø 80 cm'],
      paymentMethod: 'transfer',
      accessCode: 'AAAA-BBBB-CCCC',
      siteUrl: 'https://www.nathaliefalck.fr',
    });
    expect(enMail.subject).toContain('Thank you for your order');
    expect(enMail.html).toContain('signature-nathalie-falck.png');
    expect(enMail.html).toContain('+33 6 62 11 41 47');
    expect(enMail.html).toContain('www.nathaliefalck.fr');
  });
});
