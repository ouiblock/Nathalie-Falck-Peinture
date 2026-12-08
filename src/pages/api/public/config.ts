import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { getSettingsMap, listFaqItems } from '@/lib/db';

export const GET: APIRoute = async () => {
  const [faq, settings] = await Promise.all([listFaqItems(env.DB, true), getSettingsMap(env.DB)]);

  const roundDiameters = (settings.custom_round_diameters ?? '50,80,100,120')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const squareSizes = (settings.custom_square_sizes ?? '60x60,80x80,100x100,120x120')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return new Response(
    JSON.stringify({
      faq: faq.map((item) => ({ id: item.id, question: item.question, answer: item.answer })),
      custom: {
        roundDiameters,
        squareSizes,
      },
      paypalHandle: settings.paypal_handle ?? '',
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=60',
      },
    }
  );
};
