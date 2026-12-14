import {
  ARTIST_ADDRESS,
  ARTIST_PHONE_DISPLAY,
  ARTIST_WEBSITE_DISPLAY,
  resolveEmailLang,
  wrapGalleryShell,
  type EmailLang,
} from './gallery-emails';

export interface CustomRequestEmailData {
  clientName: string;
  lang?: string;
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
  assetBaseUrl?: string;
}

function esc(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

interface CustomStrings {
  greeting: (name: string) => string;
  messageFrom: string;
  summaryTitle: string;
  shapeRound: string;
  shapeSquare: string;
  lblFormat: string;
  lblRoom: string;
  lblLight: string;
  lblColors: string;
  lblSpecial: string;
  notSpecified: string;
  leadTime: string;
  signOff: string;
  status: Record<'approved' | 'rejected' | 'replied', { badge: string; headline: string; subject: string }>;
}

const CUSTOM_I18N: Record<EmailLang, CustomStrings> = {
  fr: {
    greeting: (n) => (n ? `Bonjour ${n},` : 'Bonjour,'),
    messageFrom: 'Un mot personnel de Nathalie Falck',
    summaryTitle: 'Récapitulatif de votre projet sur mesure',
    shapeRound: 'Œuvre ronde',
    shapeSquare: 'Œuvre carrée',
    lblFormat: 'Format & univers',
    lblRoom: 'Pièce / espace',
    lblLight: 'Lumière naturelle',
    lblColors: 'Teintes souhaitées',
    lblSpecial: 'Demandes particulières',
    notSpecified: 'Non précisé',
    leadTime:
      'Délai indicatif de création à l’atelier : 2 à 7 mois · Pièce unique signée et accompagnée de son certificat d’authenticité.',
    signOff: 'Avec toute ma bienveillance et ma gratitude,',
    status: {
      approved: {
        badge: 'Projet sur mesure validé',
        headline: 'Votre projet sur mesure est validé',
        subject: 'Votre projet sur mesure est validé — Atelier Nathalie Falck',
      },
      rejected: {
        badge: 'Projet à affiner ensemble',
        headline: 'Suite à votre demande sur mesure',
        subject: 'À propos de votre projet sur mesure — Atelier Nathalie Falck',
      },
      replied: {
        badge: 'Message de l’atelier',
        headline: 'Échange autour de votre création sur mesure',
        subject: 'Réponse de Nathalie Falck concernant votre création sur mesure',
      },
    },
  },
  en: {
    greeting: (n) => (n ? `Dear ${n},` : 'Hello,'),
    messageFrom: 'A personal note from Nathalie Falck',
    summaryTitle: 'Summary of your bespoke project',
    shapeRound: 'Round canvas',
    shapeSquare: 'Square canvas',
    lblFormat: 'Format & palette',
    lblRoom: 'Room / space',
    lblLight: 'Natural light',
    lblColors: 'Desired hues',
    lblSpecial: 'Special requests',
    notSpecified: 'Not specified',
    leadTime:
      'Estimated studio creation timeline: 2 to 7 months · One-of-a-kind signed artwork with certificate of authenticity.',
    signOff: 'With warmth and gratitude,',
    status: {
      approved: {
        badge: 'Bespoke project approved',
        headline: 'Your bespoke project is approved',
        subject: 'Your bespoke project is approved — Atelier Nathalie Falck',
      },
      rejected: {
        badge: 'Project to refine together',
        headline: 'Regarding your bespoke request',
        subject: 'Regarding your bespoke project — Atelier Nathalie Falck',
      },
      replied: {
        badge: 'Note from the studio',
        headline: 'About your bespoke creation',
        subject: 'Reply from Nathalie Falck about your bespoke creation',
      },
    },
  },
};

export function getCustomRequestEmailSubject(
  status: 'approved' | 'rejected' | 'replied',
  lang?: string
): string {
  const l = resolveEmailLang(lang);
  return CUSTOM_I18N[l].status[status].subject;
}

export function renderCustomRequestEmailHtml(data: CustomRequestEmailData): string {
  const lang = resolveEmailLang(data.lang);
  const t = CUSTOM_I18N[lang];
  const st = t.status[data.status];
  const shapeLabel = data.shape === 'rond' ? t.shapeRound : t.shapeSquare;
  const replyHtml = esc(data.artistReply).replaceAll('\n', '<br />');

  const rows: Array<[string, string]> = [
    [t.lblFormat, `${shapeLabel} · ${data.variantName} · ${data.dimensions}`],
    [t.lblRoom, data.room || t.notSpecified],
    [t.lblLight, data.naturalLight || t.notSpecified],
    [t.lblColors, data.desiredColors || t.notSpecified],
  ];
  if (data.specialRequests.trim()) {
    rows.push([t.lblSpecial, data.specialRequests]);
  }

  const bodyHtml = `
    <p style="margin: 0 0 18px;">${esc(t.greeting(data.clientName))}</p>
    <div style="margin: 0 0 24px; padding: 20px 22px; background-color: #FAF8F4; border-left: 3px solid #B8923A;">
      <p style="margin: 0 0 8px; font-family: Arial, Helvetica, sans-serif; font-size: 11px; text-transform: uppercase; letter-spacing: 0.12em; color: #8F6F22; font-weight: 700;">
        ${esc(t.messageFrom)}
      </p>
      <p style="margin: 0; font-size: 15px; line-height: 1.72; color: #1C1917;">${replyHtml}</p>
    </div>

    <p style="margin: 0 0 10px; font-family: Arial, Helvetica, sans-serif; font-size: 11px; text-transform: uppercase; letter-spacing: 0.14em; color: #78716C;">
      ${esc(t.summaryTitle)}
    </p>
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border: 1px solid #E7E2D8; border-collapse: collapse; font-family: Arial, Helvetica, sans-serif; margin-bottom: 18px;">
      ${rows
        .map(
          ([k, v]) => `<tr>
            <td style="padding: 10px 14px; border-bottom: 1px solid #EFEAE0; background-color: #FAF8F4; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #78716C; width: 38%; vertical-align: top;">${esc(k)}</td>
            <td style="padding: 10px 14px; border-bottom: 1px solid #EFEAE0; font-size: 14px; color: #1C1917; vertical-align: top;">${esc(v)}</td>
          </tr>`
        )
        .join('')}
    </table>

    <p style="margin: 0; font-family: Arial, Helvetica, sans-serif; font-size: 12px; color: #57534E;">
      ${esc(t.leadTime)}
    </p>
  `;

  return wrapGalleryShell({
    lang,
    headline: st.headline,
    badge: st.badge,
    bodyHtml,
    assetBaseUrl: data.assetBaseUrl ?? data.siteUrl,
  });
}

export function renderCustomRequestEmailText(data: CustomRequestEmailData): string {
  const lang = resolveEmailLang(data.lang);
  const t = CUSTOM_I18N[lang];
  const st = t.status[data.status];
  const shapeLabel = data.shape === 'rond' ? t.shapeRound : t.shapeSquare;

  return [
    st.headline,
    '',
    t.greeting(data.clientName),
    '',
    data.artistReply,
    '',
    `--- ${t.summaryTitle} ---`,
    `${t.lblFormat} : ${shapeLabel} · ${data.variantName} · ${data.dimensions}`,
    `${t.lblRoom} : ${data.room || t.notSpecified}`,
    `${t.lblLight} : ${data.naturalLight || t.notSpecified}`,
    `${t.lblColors} : ${data.desiredColors || t.notSpecified}`,
    data.specialRequests ? `${t.lblSpecial} : ${data.specialRequests}` : '',
    '',
    t.leadTime,
    '',
    t.signOff,
    'Nathalie Falck',
    `Tél. / WhatsApp : ${ARTIST_PHONE_DISPLAY}`,
    `Site : ${ARTIST_WEBSITE_DISPLAY}`,
    ARTIST_ADDRESS,
  ]
    .filter(Boolean)
    .join('\n');
}
