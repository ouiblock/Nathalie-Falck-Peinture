import { formatEurCents } from '@/lib/invoice';
import { escapeHtml } from './invoice';

export interface OrderConfirmedData {
  orderNumber: string;
  customerName: string;
  artworkTitles: string[];
  totalCents: number;
  statusLabel: string;
  trackingNote?: string;
}

export function renderOrderStatusHtml(data: OrderConfirmedData): string {
  const items = data.artworkTitles.map((t) => `<li>${escapeHtml(t)}</li>`).join('');
  return `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8" /></head>
<body style="margin:0;padding:24px;background:#F7F6F3;font-family:Inter,-apple-system,sans-serif;color:#232B35;">
  <div style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid rgba(62,74,89,0.14);padding:32px;">
    <p style="margin:0 0 6px;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#8F6F22;">Atelier Nathalie Falck · Strasbourg</p>
    <h1 style="margin:0 0 16px;font-family:'Cormorant Garamond',Georgia,serif;font-size:26px;font-weight:500;">Mise à jour de votre commande ${escapeHtml(data.orderNumber)}</h1>
    <p style="font-size:14px;color:#3E4A59;line-height:1.6;">Bonjour ${escapeHtml(data.customerName)},</p>
    <p style="font-size:14px;color:#3E4A59;line-height:1.6;">
      Votre commande <strong>${escapeHtml(data.orderNumber)}</strong> (${escapeHtml(formatEurCents(data.totalCents))}) est désormais au statut :
      <strong>${escapeHtml(data.statusLabel)}</strong>.
    </p>
    <ul style="font-size:14px;color:#232B35;">${items}</ul>
    ${data.trackingNote ? `<p style="font-size:14px;color:#232B35;background:#F7F6F3;padding:12px 16px;border-left:2px solid #B8923A;">${escapeHtml(data.trackingNote)}</p>` : ''}
    <p style="margin-top:24px;font-size:13px;color:#5C6978;">Avec toute mon attention,<br/>Nathalie Falck</p>
  </div>
</body>
</html>`;
}

export function renderOrderStatusText(data: OrderConfirmedData): string {
  return [
    `Bonjour ${data.customerName},`,
    `Votre commande ${data.orderNumber} (${formatEurCents(data.totalCents)}) est désormais au statut : ${data.statusLabel}.`,
    ...(data.trackingNote ? [data.trackingNote] : []),
    '',
    'Nathalie Falck — 19 Boulevard de Nancy, 67000 Strasbourg',
  ].join('\n');
}
