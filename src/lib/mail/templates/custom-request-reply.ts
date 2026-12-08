export interface CustomRequestEmailData {
  clientName: string;
  status: 'approved' | 'rejected' | 'replied';
  artistReply: string;
  shape: 'rond' | 'carre';
  variantName: string;
  dimensions: string;
  room: string;
  naturalLight: string;
  desiredColors: string;
  specialRequests: string;
  siteUrl: string;
}

function esc(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const STATUS_META: Record<
  CustomRequestEmailData['status'],
  { badge: string; headline: string; accent: string; bg: string }
> = {
  approved: {
    badge: 'Demande validée par l’atelier',
    headline: 'Votre projet sur mesure est validé',
    accent: '#9a7b3e',
    bg: '#f8f4ea',
  },
  rejected: {
    badge: 'Projet à ajuster',
    headline: 'Suite à votre demande sur mesure',
    accent: '#78716c',
    bg: '#f5f5f4',
  },
  replied: {
    badge: 'Réponse de Nathalie Falck',
    headline: 'Échange autour de votre création sur mesure',
    accent: '#1c1917',
    bg: '#fafaf9',
  },
};

export function renderCustomRequestEmailHtml(data: CustomRequestEmailData): string {
  const meta = STATUS_META[data.status];
  const greeting = data.clientName ? `Bonjour ${esc(data.clientName)},` : 'Bonjour,';
  const shapeLabel = data.shape === 'carre' ? 'Œuvre carrée' : 'Œuvre ronde';
  const formatLine = [shapeLabel, data.variantName, data.dimensions].filter(Boolean).map(esc).join(' · ');

  const rows: Array<[string, string]> = [
    ['Format & univers', formatLine || shapeLabel],
    ['Pièce / espace', data.room || 'Non précisé'],
    ['Lumière naturelle', data.naturalLight || 'Non précisée'],
    ['Teintes souhaitées', data.desiredColors || 'À définir ensemble'],
    ['Demandes particulières', data.specialRequests || 'Aucune précision particulière'],
  ];

  const rowsHtml = rows
    .map(
      ([label, val]) => `
        <tr>
          <td style="padding: 10px 14px; border-bottom: 1px solid #e7e5e4; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #78716c; width: 38%; vertical-align: top;">
            ${esc(label)}
          </td>
          <td style="padding: 10px 14px; border-bottom: 1px solid #e7e5e4; font-size: 14px; color: #1c1917; vertical-align: top;">
            ${esc(val)}
          </td>
        </tr>`
    )
    .join('');

  return `<!doctype html>
<html lang="fr">
  <body style="margin: 0; padding: 24px 12px; background-color: #f4f2ee; font-family: Georgia, 'Times New Roman', serif; color: #1c1917;">
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width: 620px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e5e1d8;">
      <tr>
        <td style="padding: 28px 32px 20px; border-bottom: 1px solid #e5e1d8; background-color: #faf9f6;">
          <p style="margin: 0 0 8px; font-family: Arial, sans-serif; font-size: 11px; text-transform: uppercase; letter-spacing: 0.16em; color: #9a7b3e;">
            Atelier Nathalie Falck · Strasbourg
          </p>
          <h1 style="margin: 0; font-size: 26px; font-weight: normal; line-height: 1.25; color: #1c1917;">
            ${esc(meta.headline)}
          </h1>
          <div style="margin-top: 14px; display: inline-block; padding: 6px 12px; background-color: ${meta.bg}; border: 1px solid ${meta.accent}; font-family: Arial, sans-serif; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: ${meta.accent};">
            ${esc(meta.badge)}
          </div>
        </td>
      </tr>

      <tr>
        <td style="padding: 28px 32px 16px; font-size: 15px; line-height: 1.65; color: #292524;">
          <p style="margin: 0 0 16px;">${greeting}</p>
          <div style="padding: 18px 20px; background-color: #fafaf9; border-left: 3px solid #c8a96e; margin-bottom: 24px;">
            <p style="margin: 0 0 6px; font-family: Arial, sans-serif; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #78716c;">
              Message de Nathalie Falck
            </p>
            <p style="margin: 0; white-space: pre-line; font-size: 15px; color: #1c1917;">${esc(data.artistReply)}</p>
          </div>

          <p style="margin: 0 0 10px; font-family: Arial, sans-serif; font-size: 11px; text-transform: uppercase; letter-spacing: 0.14em; color: #78716c;">
            Récapitulatif de votre projet sur mesure
          </p>
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border: 1px solid #e7e5e4; border-collapse: collapse; font-family: Arial, sans-serif;">
            ${rowsHtml}
          </table>

          <p style="margin: 22px 0 0; font-family: Arial, sans-serif; font-size: 13px; color: #57534e; line-height: 1.6;">
            Délai indicatif de création à l’atelier : <strong>3 à 7 mois</strong> · Chaque toile est une pièce unique signée et accompagnée de son certificat d’authenticité.
          </p>
        </td>
      </tr>

      <tr>
        <td style="padding: 20px 32px 28px; border-top: 1px solid #e5e1d8; background-color: #faf9f6; font-family: Arial, sans-serif; font-size: 12px; color: #78716c;">
          <p style="margin: 0 0 8px;">
            Vous pouvez répondre directement à cet email pour poursuivre l’échange avec Nathalie.
          </p>
          <p style="margin: 0;">
            Atelier Nathalie Falck · 19 Boulevard de Nancy, 67000 Strasbourg ·
            <a href="${esc(data.siteUrl)}" style="color: #9a7b3e; text-decoration: underline;">Visiter la galerie</a>
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function renderCustomRequestEmailText(data: CustomRequestEmailData): string {
  const meta = STATUS_META[data.status];
  const shapeLabel = data.shape === 'carre' ? 'Œuvre carrée' : 'Œuvre ronde';
  return [
    `Atelier Nathalie Falck — ${meta.headline}`,
    `Statut : ${meta.badge}`,
    '',
    data.clientName ? `Bonjour ${data.clientName},` : 'Bonjour,',
    '',
    'Message de Nathalie Falck :',
    data.artistReply,
    '',
    '--- Récapitulatif de votre projet sur mesure ---',
    `Format & univers : ${[shapeLabel, data.variantName, data.dimensions].filter(Boolean).join(' · ')}`,
    `Pièce / espace : ${data.room || 'Non précisé'}`,
    `Lumière naturelle : ${data.naturalLight || 'Non précisée'}`,
    `Teintes souhaitées : ${data.desiredColors || 'À définir ensemble'}`,
    `Demandes particulières : ${data.specialRequests || 'Aucune précision particulière'}`,
    '',
    'Délai indicatif de création : 3 à 7 mois. Pièce unique signée + certificat d’authenticité.',
    `Galerie : ${data.siteUrl}`,
  ].join('\n');
}

