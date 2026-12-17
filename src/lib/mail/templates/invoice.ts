import { formatEurCents } from '@/lib/invoice';
import {
  ARTIST_PHONE_DISPLAY,
  ARTIST_PHONE_HREF,
  ARTIST_WEBSITE_DISPLAY,
  ARTIST_WEBSITE_URL,
  resolveEmailLang,
} from './gallery-emails';

export interface InvoiceTemplateData {
  lang?: string;
  assetBaseUrl?: string;
  invoiceNumber: string;
  orderNumber: string;
  issuedAtIso: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  shippingPostalCode: string;
  shippingCity: string;
  shippingCountry: string;
  items: Array<{ title: string; priceCents: number }>;
  shippingCents: number;
  subtotalHtCents: number;
  vatCents: number;
  totalTtcCents: number;
  vatRateBp: number;
  seller: {
    legalName: string;
    address: string;
    siren: string;
    siret: string;
    vatNumber: string;
  };
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderInvoiceHtml(data: InvoiceTemplateData): string {
  const lang = resolveEmailLang(data.lang);
  const assetBase = (data.assetBaseUrl ?? ARTIST_WEBSITE_URL).replace(/\/$/, '');
  const sigUrl = `${assetBase}/mail/signature-nathalie-falck.png?v=2`;
  const issuedDate = new Date(data.issuedAtIso).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const vatPercent = (data.vatRateBp / 100).toFixed(2).replace('.', ',');

  const itemRows = data.items
    .map(
      (item) => `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #e5e7eb;color:#232B35;">
          ${escapeHtml(item.title)}<br/>
          <span style="font-size:12px;color:#5C6978;">Œuvre d’art originale — Pièce unique, certificat d’authenticité inclus</span>
        </td>
        <td style="padding:12px 0;border-bottom:1px solid #e5e7eb;text-align:right;color:#232B35;white-space:nowrap;">
          ${escapeHtml(formatEurCents(item.priceCents))}
        </td>
      </tr>`
    )
    .join('');

  const shippingRow =
    data.shippingCents > 0
      ? `<tr>
          <td style="padding:12px 0;border-bottom:1px solid #e5e7eb;color:#3E4A59;">Emballage sécurisé &amp; transport assuré</td>
          <td style="padding:12px 0;border-bottom:1px solid #e5e7eb;text-align:right;color:#232B35;">${escapeHtml(formatEurCents(data.shippingCents))}</td>
        </tr>`
      : '';

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <title>Facture ${escapeHtml(data.invoiceNumber)} — Nathalie Falck</title>
</head>
<body style="margin:0;padding:32px 16px;background:#F7F6F3;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#232B35;">
  <div style="max-width:680px;margin:0 auto;background:#FFFFFF;border:1px solid rgba(62,74,89,0.14);padding:40px;">
    <table style="width:100%;border-collapse:collapse;margin-bottom:32px;">
      <tr>
        <td style="vertical-align:top;">
          <p style="margin:0 0 6px;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#8F6F22;">Facture d’œuvre d’art originale</p>
          <img src="${escapeHtml(sigUrl)}" alt="Nathalie Falck" width="94" style="display:block;width:94px;height:auto;border:0;margin:4px 0 6px;" />
          <p style="margin:6px 0 0;font-size:13px;color:#5C6978;line-height:1.5;">
            ${escapeHtml(data.seller.legalName)}<br/>
            ${escapeHtml(data.seller.address)}<br/>
            SIREN ${escapeHtml(data.seller.siren)} · SIRET ${escapeHtml(data.seller.siret)}<br/>
            TVA intracommunautaire : ${escapeHtml(data.seller.vatNumber)}
          </p>
        </td>
        <td style="vertical-align:top;text-align:right;">
          <p style="margin:0;font-size:12px;color:#5C6978;">N° de facture</p>
          <p style="margin:2px 0 12px;font-size:18px;font-weight:600;color:#232B35;">${escapeHtml(data.invoiceNumber)}</p>
          <p style="margin:0;font-size:12px;color:#5C6978;">Émise le ${escapeHtml(issuedDate)}</p>
          <p style="margin:2px 0 0;font-size:12px;color:#5C6978;">Commande ${escapeHtml(data.orderNumber)}</p>
        </td>
      </tr>
    </table>

    <div style="background:#F7F6F3;padding:16px 20px;margin-bottom:28px;border-left:2px solid #B8923A;">
      <p style="margin:0 0 4px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#8F6F22;">Client / Acquéreur</p>
      <p style="margin:0;font-size:14px;color:#232B35;font-weight:500;">${escapeHtml(data.customerName)}</p>
      <p style="margin:4px 0 0;font-size:13px;color:#3E4A59;">
        ${escapeHtml(data.shippingAddress)}<br/>
        ${escapeHtml(data.shippingPostalCode)} ${escapeHtml(data.shippingCity)} (${escapeHtml(data.shippingCountry)})<br/>
        ${escapeHtml(data.customerEmail)}
      </p>
    </div>

    <table style="width:100%;border-collapse:collapse;font-size:14px;">
      <thead>
        <tr>
          <th style="text-align:left;padding-bottom:10px;border-bottom:2px solid #232B35;font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:#5C6978;">Désignation</th>
          <th style="text-align:right;padding-bottom:10px;border-bottom:2px solid #232B35;font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:#5C6978;">Montant TTC</th>
        </tr>
      </thead>
      <tbody>
        ${itemRows}
        ${shippingRow}
      </tbody>
    </table>

    <table style="width:100%;border-collapse:collapse;margin-top:24px;font-size:14px;">
      <tr>
        <td style="padding:6px 0;color:#5C6978;text-align:right;">Total HT</td>
        <td style="padding:6px 0 6px 24px;text-align:right;width:140px;color:#232B35;">${escapeHtml(formatEurCents(data.subtotalHtCents))}</td>
      </tr>
      <tr>
        <td style="padding:6px 0;color:#5C6978;text-align:right;">TVA (${escapeHtml(vatPercent)} %)</td>
        <td style="padding:6px 0 6px 24px;text-align:right;color:#232B35;">${escapeHtml(formatEurCents(data.vatCents))}</td>
      </tr>
      <tr>
        <td style="padding:12px 0 0;border-top:2px solid #232B35;font-weight:600;text-align:right;color:#232B35;">Total TTC réglé</td>
        <td style="padding:12px 0 0 24px;border-top:2px solid #232B35;font-weight:600;font-size:17px;text-align:right;color:#232B35;">${escapeHtml(formatEurCents(data.totalTtcCents))}</td>
      </tr>
    </table>

    <table style="width:100%;border-collapse:collapse;margin-top:28px;padding-top:18px;border-top:1px solid rgba(62,74,89,0.14);">
      <tr>
        <td style="padding-top:18px;vertical-align:bottom;">
          <p style="margin:0 0 6px;font-family:Georgia,serif;font-style:italic;font-size:14px;color:#57534E;">
            ${lang === 'fr' ? 'Avec toute ma bienveillance,' : 'With warmth and gratitude,'}
          </p>
          <img src="${escapeHtml(sigUrl)}" alt="Nathalie Falck" width="118" style="display:block;width:118px;height:auto;border:0;" />
        </td>
        <td style="padding-top:18px;text-align:right;vertical-align:bottom;font-size:12px;color:#5C6978;line-height:1.6;">
          <a href="${ARTIST_PHONE_HREF}" style="color:#8F6F22;text-decoration:none;font-weight:600;">${ARTIST_PHONE_DISPLAY}</a><br/>
          <a href="${ARTIST_WEBSITE_URL}" style="color:#8F6F22;text-decoration:underline;">${ARTIST_WEBSITE_DISPLAY}</a>
        </td>
      </tr>
    </table>

    <p style="margin:24px 0 0;padding-top:14px;border-top:1px solid rgba(62,74,89,0.12);font-size:11px;color:#5C6978;line-height:1.6;">
      Œuvre originale créée par l’artiste-auteur (code APE 90.03A). Conformément aux articles L. 111-1 et L. 111-3 du Code de la propriété intellectuelle, la cession du support matériel n’emporte pas cession des droits de reproduction ou de représentation.
    </p>
  </div>
</body>
</html>`;
}

export function renderInvoiceText(data: InvoiceTemplateData): string {
  const lines = [
    `FACTURE ${data.invoiceNumber} — Nathalie Falck`,
    `Commande : ${data.orderNumber}`,
    `Client : ${data.customerName} (${data.customerEmail})`,
    `Adresse : ${data.shippingAddress}, ${data.shippingPostalCode} ${data.shippingCity}, ${data.shippingCountry}`,
    '',
    'Détails :',
    ...data.items.map((item) => `- ${item.title} : ${formatEurCents(item.priceCents)}`),
    ...(data.shippingCents > 0 ? [`- Livraison assurée : ${formatEurCents(data.shippingCents)}`] : []),
    '',
    `Total HT : ${formatEurCents(data.subtotalHtCents)}`,
    `TVA (${(data.vatRateBp / 100).toFixed(2)} %) : ${formatEurCents(data.vatCents)}`,
    `Total TTC : ${formatEurCents(data.totalTtcCents)}`,
    '',
    `${data.seller.legalName} — ${data.seller.address}`,
    `SIREN ${data.seller.siren} — TVA ${data.seller.vatNumber}`,
    `Tél. : ${ARTIST_PHONE_DISPLAY} · ${ARTIST_WEBSITE_DISPLAY}`,
  ];
  return lines.join('\n');
}
