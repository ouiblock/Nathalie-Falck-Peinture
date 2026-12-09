import type { SupportedLang } from '@/lib/i18n/translations';

export interface CustomRequestEmailData {
  clientName: string;
  lang?: SupportedLang;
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

interface EmailStrings {
  greeting: (name: string) => string;
  studioTag: string;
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
  replyHint: string;
  visitGallery: string;
  status: Record<'approved' | 'rejected' | 'replied', { badge: string; headline: string; subject: string }>;
}

const EMAIL_I18N: Record<SupportedLang, EmailStrings> = {
  fr: {
    greeting: (n) => (n ? `Bonjour ${n},` : 'Bonjour,'),
    studioTag: 'Atelier Nathalie Falck · Strasbourg',
    messageFrom: 'Message de Nathalie Falck',
    summaryTitle: 'Récapitulatif de votre projet sur mesure',
    shapeRound: 'Œuvre ronde',
    shapeSquare: 'Œuvre carrée',
    lblFormat: 'Format & univers',
    lblRoom: 'Pièce / espace',
    lblLight: 'Lumière naturelle',
    lblColors: 'Teintes souhaitées',
    lblSpecial: 'Demandes particulières',
    notSpecified: 'Non précisé',
    leadTime: 'Délai indicatif de création à l’atelier : 3 à 7 mois · Pièce unique signée et accompagnée de son certificat d’authenticité.',
    replyHint: 'Vous pouvez répondre directement à cet email pour poursuivre l’échange avec Nathalie.',
    visitGallery: 'Visiter la galerie',
    status: {
      approved: { badge: 'Demande validée par l’atelier', headline: 'Votre projet sur mesure est validé', subject: 'Votre projet sur mesure est validé — Atelier Nathalie Falck' },
      rejected: { badge: 'Projet à ajuster', headline: 'Suite à votre demande sur mesure', subject: 'À propos de votre projet sur mesure — Atelier Nathalie Falck' },
      replied: { badge: 'Réponse de Nathalie Falck', headline: 'Échange autour de votre création sur mesure', subject: 'Réponse de Nathalie Falck concernant votre création sur mesure' },
    },
  },
  en: {
    greeting: (n) => (n ? `Hello ${n},` : 'Hello,'),
    studioTag: 'Atelier Nathalie Falck · Strasbourg',
    messageFrom: 'Message from Nathalie Falck',
    summaryTitle: 'Summary of your bespoke project',
    shapeRound: 'Round artwork',
    shapeSquare: 'Square artwork',
    lblFormat: 'Format & palette',
    lblRoom: 'Room / space',
    lblLight: 'Natural light',
    lblColors: 'Desired hues',
    lblSpecial: 'Special requests',
    notSpecified: 'Not specified',
    leadTime: 'Estimated studio creation lead time: 3 to 7 months · One-of-a-kind signed artwork with certificate of authenticity.',
    replyHint: 'You may reply directly to this email to continue the conversation with Nathalie.',
    visitGallery: 'Visit the gallery',
    status: {
      approved: { badge: 'Approved by the studio', headline: 'Your bespoke project is approved', subject: 'Your bespoke project is approved — Atelier Nathalie Falck' },
      rejected: { badge: 'Project to adjust', headline: 'Regarding your bespoke request', subject: 'Regarding your bespoke project — Atelier Nathalie Falck' },
      replied: { badge: 'Reply from Nathalie Falck', headline: 'About your bespoke creation', subject: 'Reply from Nathalie Falck about your bespoke creation' },
    },
  },
  de: {
    greeting: (n) => (n ? `Guten Tag ${n},` : 'Guten Tag,'),
    studioTag: 'Atelier Nathalie Falck · Straßburg',
    messageFrom: 'Nachricht von Nathalie Falck',
    summaryTitle: 'Zusammenfassung Ihres Projekts nach Maß',
    shapeRound: 'Rundes Werk',
    shapeSquare: 'Quadratisches Werk',
    lblFormat: 'Format & Farbwelt',
    lblRoom: 'Raum',
    lblLight: 'Tageslicht',
    lblColors: 'Gewünschte Farbtöne',
    lblSpecial: 'Besondere Wünsche',
    notSpecified: 'Nicht angegeben',
    leadTime: 'Ungefähre Fertigungszeit im Atelier: 3 bis 7 Monate · Signiertes Unikat mit Echtheitszertifikat.',
    replyHint: 'Sie können direkt auf diese E-Mail antworten, um den Austausch mit Nathalie fortzusetzen.',
    visitGallery: 'Galerie besuchen',
    status: {
      approved: { badge: 'Vom Atelier bestätigt', headline: 'Ihr Werk nach Maß ist bestätigt', subject: 'Ihr Projekt nach Maß wurde bestätigt — Atelier Nathalie Falck' },
      rejected: { badge: 'Projekt anzupassen', headline: 'Zu Ihrer Anfrage nach Maß', subject: 'Zu Ihrem Projekt nach Maß — Atelier Nathalie Falck' },
      replied: { badge: 'Antwort von Nathalie Falck', headline: 'Austausch zu Ihrer Maßanfertigung', subject: 'Antwort von Nathalie Falck zu Ihrer Maßanfertigung' },
    },
  },
  es: {
    greeting: (n) => (n ? `Hola ${n},` : 'Hola,'),
    studioTag: 'Atelier Nathalie Falck · Estrasburgo',
    messageFrom: 'Mensaje de Nathalie Falck',
    summaryTitle: 'Resumen de su proyecto a medida',
    shapeRound: 'Obra redonda',
    shapeSquare: 'Obra cuadrada',
    lblFormat: 'Formato y paleta',
    lblRoom: 'Estancia / espacio',
    lblLight: 'Luz natural',
    lblColors: 'Tonos deseados',
    lblSpecial: 'Peticiones particulares',
    notSpecified: 'No especificado',
    leadTime: 'Plazo orientativo de creación en taller: 3 a 7 meses · Pieza única firmada con certificado de autenticidad.',
    replyHint: 'Puede responder directamente a este correo para continuar la conversación con Nathalie.',
    visitGallery: 'Visitar la galería',
    status: {
      approved: { badge: 'Validado por el taller', headline: 'Su proyecto a medida ha sido validado', subject: 'Su proyecto a medida ha sido validado — Atelier Nathalie Falck' },
      rejected: { badge: 'Proyecto por ajustar', headline: 'Sobre su solicitud a medida', subject: 'Sobre su proyecto a medida — Atelier Nathalie Falck' },
      replied: { badge: 'Respuesta de Nathalie Falck', headline: 'Conversación sobre su obra a medida', subject: 'Respuesta de Nathalie Falck sobre su obra a medida' },
    },
  },
  it: {
    greeting: (n) => (n ? `Buongiorno ${n},` : 'Buongiorno,'),
    studioTag: 'Atelier Nathalie Falck · Strasburgo',
    messageFrom: 'Messaggio di Nathalie Falck',
    summaryTitle: 'Riepilogo del suo progetto su misura',
    shapeRound: 'Opera rotonda',
    shapeSquare: 'Opera quadrata',
    lblFormat: 'Formato e palette',
    lblRoom: 'Ambiente / stanza',
    lblLight: 'Luce naturale',
    lblColors: 'Tonalità desiderate',
    lblSpecial: 'Richieste particolari',
    notSpecified: 'Non specificato',
    leadTime: 'Tempi indicativi di creazione in atelier: 3–7 mesi · Pezzo unico firmato con certificato di autenticità.',
    replyHint: 'Può rispondere direttamente a questa email per continuare il dialogo con Nathalie.',
    visitGallery: 'Visita la galleria',
    status: {
      approved: { badge: 'Approvato dall’atelier', headline: 'Il suo progetto su misura è approvato', subject: 'Il suo progetto su misura è approvato — Atelier Nathalie Falck' },
      rejected: { badge: 'Progetto da adattare', headline: 'In merito alla sua richiesta su misura', subject: 'In merito al suo progetto su misura — Atelier Nathalie Falck' },
      replied: { badge: 'Risposta di Nathalie Falck', headline: 'Dialogo sulla sua opera su misura', subject: 'Risposta di Nathalie Falck sulla sua opera su misura' },
    },
  },
  ru: {
    greeting: (n) => (n ? `Здравствуйте, ${n}!` : 'Здравствуйте!'),
    studioTag: 'Мастерская Натали Фальк · Страсбург',
    messageFrom: 'Сообщение от Натали Фальк',
    summaryTitle: 'Детали вашего индивидуального заказа',
    shapeRound: 'Круглая картина',
    shapeSquare: 'Квадратная картина',
    lblFormat: 'Формат и палитра',
    lblRoom: 'Помещение',
    lblLight: 'Естественный свет',
    lblColors: 'Желаемые оттенки',
    lblSpecial: 'Особые пожелания',
    notSpecified: 'Не указано',
    leadTime: 'Ориентировочный срок создания в мастерской: 3–7 месяцев · Уникальное произведение с подписью и сертификатом подлинности.',
    replyHint: 'Вы можете ответить прямо на это письмо, чтобы продолжить общение с Натали.',
    visitGallery: 'Перейти в галерею',
    status: {
      approved: { badge: 'Подтверждено мастерской', headline: 'Ваш проект на заказ подтверждён', subject: 'Ваш индивидуальный проект подтверждён — Atelier Nathalie Falck' },
      rejected: { badge: 'Требуется уточнение', headline: 'По вашему индивидуальному запросу', subject: 'По вашему индивидуальному проекту — Atelier Nathalie Falck' },
      replied: { badge: 'Ответ от Натали Фальк', headline: 'Обсуждение вашей картины на заказ', subject: 'Ответ Натали Фальк по вашей картине на заказ' },
    },
  },
  zh: {
    greeting: (n) => (n ? `您好 ${n}，` : '您好，'),
    studioTag: 'Nathalie Falck 工作室 · 斯特拉斯堡',
    messageFrom: '来自 Nathalie Falck 的回复',
    summaryTitle: '您的私人定制方案摘要',
    shapeRound: '圆形画作',
    shapeSquare: '方形画作',
    lblFormat: '形状与色调',
    lblRoom: '空间 / 房间',
    lblLight: '自然光线',
    lblColors: '心仪色系',
    lblSpecial: '特别需求',
    notSpecified: '未填写',
    leadTime: '工作室预计创作周期：3 至 7 个月 · 全球孤品，附艺术家亲笔签名及真品证书。',
    replyHint: '您可以直接回复此邮件，继续与 Nathalie 沟通细节。',
    visitGallery: '访问画廊网站',
    status: {
      approved: { badge: '工作室已确认', headline: '您的私人定制方案已确认', subject: '您的定制方案已确认 — Atelier Nathalie Falck' },
      rejected: { badge: '方案需调整', headline: '关于您的私人定制需求', subject: '关于您的定制方案 — Atelier Nathalie Falck' },
      replied: { badge: 'Nathalie Falck 的回复', headline: '关于您的专属定制画作', subject: 'Nathalie Falck 关于您定制画作的回复' },
    },
  },
};

const STATUS_STYLE: Record<CustomRequestEmailData['status'], { accent: string; bg: string }> = {
  approved: { accent: '#9a7b3e', bg: '#f8f4ea' },
  rejected: { accent: '#78716c', bg: '#f5f5f4' },
  replied: { accent: '#1c1917', bg: '#fafaf9' },
};

export function getCustomRequestEmailSubject(status: CustomRequestEmailData['status'], lang: SupportedLang = 'fr'): string {
  return (EMAIL_I18N[lang] ?? EMAIL_I18N.fr).status[status].subject;
}

export function renderCustomRequestEmailHtml(data: CustomRequestEmailData): string {
  const lang = data.lang && EMAIL_I18N[data.lang] ? data.lang : 'fr';
  const t = EMAIL_I18N[lang];
  const st = t.status[data.status];
  const style = STATUS_STYLE[data.status];
  const shapeLabel = data.shape === 'carre' ? t.shapeSquare : t.shapeRound;
  const formatLine = [shapeLabel, data.variantName, data.dimensions].filter(Boolean).map(esc).join(' · ');

  const rows: Array<[string, string]> = [
    [t.lblFormat, formatLine || shapeLabel],
    [t.lblRoom, data.room || t.notSpecified],
    [t.lblLight, data.naturalLight || t.notSpecified],
    [t.lblColors, data.desiredColors || t.notSpecified],
    [t.lblSpecial, data.specialRequests || t.notSpecified],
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
<html lang="${lang}">
  <body style="margin: 0; padding: 24px 12px; background-color: #f4f2ee; font-family: Georgia, 'Times New Roman', serif; color: #1c1917;">
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width: 620px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e5e1d8;">
      <tr>
        <td style="padding: 28px 32px 20px; border-bottom: 1px solid #e5e1d8; background-color: #faf9f6;">
          <p style="margin: 0 0 8px; font-family: Arial, sans-serif; font-size: 11px; text-transform: uppercase; letter-spacing: 0.16em; color: #9a7b3e;">
            ${esc(t.studioTag)}
          </p>
          <h1 style="margin: 0; font-size: 26px; font-weight: normal; line-height: 1.25; color: #1c1917;">
            ${esc(st.headline)}
          </h1>
          <div style="margin-top: 14px; display: inline-block; padding: 6px 12px; background-color: ${style.bg}; border: 1px solid ${style.accent}; font-family: Arial, sans-serif; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: ${style.accent};">
            ${esc(st.badge)}
          </div>
        </td>
      </tr>

      <tr>
        <td style="padding: 28px 32px 16px; font-size: 15px; line-height: 1.65; color: #292524;">
          <p style="margin: 0 0 16px;">${esc(t.greeting(data.clientName))}</p>
          <div style="padding: 18px 20px; background-color: #fafaf9; border-left: 3px solid #c8a96e; margin-bottom: 24px;">
            <p style="margin: 0 0 6px; font-family: Arial, sans-serif; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #78716c;">
              ${esc(t.messageFrom)}
            </p>
            <p style="margin: 0; white-space: pre-line; font-size: 15px; color: #1c1917;">${esc(data.artistReply)}</p>
          </div>

          <p style="margin: 0 0 10px; font-family: Arial, sans-serif; font-size: 11px; text-transform: uppercase; letter-spacing: 0.14em; color: #78716c;">
            ${esc(t.summaryTitle)}
          </p>
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border: 1px solid #e7e5e4; border-collapse: collapse; font-family: Arial, sans-serif;">
            ${rowsHtml}
          </table>

          <p style="margin: 22px 0 0; font-family: Arial, sans-serif; font-size: 13px; color: #57534e; line-height: 1.6;">
            ${esc(t.leadTime)}
          </p>
        </td>
      </tr>

      <tr>
        <td style="padding: 20px 32px 28px; border-top: 1px solid #e5e1d8; background-color: #faf9f6; font-family: Arial, sans-serif; font-size: 12px; color: #78716c;">
          <p style="margin: 0 0 8px;">${esc(t.replyHint)}</p>
          <p style="margin: 0;">
            ${esc(t.studioTag)} · 19 Boulevard de Nancy, 67000 Strasbourg ·
            <a href="${esc(data.siteUrl)}" style="color: #9a7b3e; text-decoration: underline;">${esc(t.visitGallery)}</a>
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function renderCustomRequestEmailText(data: CustomRequestEmailData): string {
  const lang = data.lang && EMAIL_I18N[data.lang] ? data.lang : 'fr';
  const t = EMAIL_I18N[lang];
  const st = t.status[data.status];
  const shapeLabel = data.shape === 'carre' ? t.shapeSquare : t.shapeRound;
  return [
    `${t.studioTag} — ${st.headline}`,
    `${st.badge}`,
    '',
    t.greeting(data.clientName),
    '',
    `${t.messageFrom} :`,
    data.artistReply,
    '',
    `--- ${t.summaryTitle} ---`,
    `${t.lblFormat} : ${[shapeLabel, data.variantName, data.dimensions].filter(Boolean).join(' · ')}`,
    `${t.lblRoom} : ${data.room || t.notSpecified}`,
    `${t.lblLight} : ${data.naturalLight || t.notSpecified}`,
    `${t.lblColors} : ${data.desiredColors || t.notSpecified}`,
    `${t.lblSpecial} : ${data.specialRequests || t.notSpecified}`,
    '',
    t.leadTime,
    `${t.visitGallery} : ${data.siteUrl}`,
  ].join('\n');
}
