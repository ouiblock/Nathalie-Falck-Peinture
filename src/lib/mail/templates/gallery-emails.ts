import { SUPPORTED_LANGS, type SupportedLang } from '@/lib/i18n/translations';
import { formatEurCents } from '@/lib/invoice';

function esc(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function normalizeLang(raw?: string | null): SupportedLang {
  const code = String(raw ?? 'fr').toLowerCase().slice(0, 2) as SupportedLang;
  return SUPPORTED_LANGS.includes(code) ? code : 'fr';
}

interface GalleryStrings {
  studioTag: string;
  greeting: (name: string) => string;
  worksLabel: string;
  totalLabel: string;
  paymentLabel: string;
  payTransfer: string;
  payPaypal: string;
  payStripe: string;
  codeTitle: string;
  codeHint: string;
  trackLink: string;
  carrierLabel: string;
  trackingNumberLabel: string;
  replyHint: string;
  visitGallery: string;
  created: { subject: (n: string) => string; badge: string; headline: string; intro: (n: string) => string; closing: string };
  paid: { subject: (n: string) => string; badge: string; headline: string; intro: (n: string) => string; closing: string };
  shipped: { subject: (n: string) => string; badge: string; headline: string; intro: (n: string) => string; closing: string };
  statusUpdate: { subject: (n: string, s: string) => string; badge: string; headline: string; intro: (n: string) => string; closing: string };
  statuses: Record<string, string>;
}

const STRINGS: Record<SupportedLang, GalleryStrings> = {
  fr: {
    studioTag: 'Atelier Nathalie Falck · Strasbourg',
    greeting: (n) => (n ? `Bonjour ${n},` : 'Bonjour,'),
    worksLabel: 'Œuvres concernées',
    totalLabel: 'Montant TTC',
    paymentLabel: 'Mode de règlement',
    payTransfer: 'Virement bancaire (100 % à la commande)',
    payPaypal: 'PayPal (100 % à la commande)',
    payStripe: 'Carte bancaire',
    codeTitle: 'Votre code personnel de suivi sécurisé',
    codeHint: 'Conservez ce code précieusement : il vous permet de consulter à tout moment l’avancement de votre commande sans créer de compte.',
    trackLink: 'Suivre ma commande',
    carrierLabel: 'Transporteur',
    trackingNumberLabel: 'Numéro de suivi',
    replyHint: 'Vous pouvez répondre directement à cet email pour échanger avec Nathalie.',
    visitGallery: 'Visiter la galerie',
    created: {
      subject: (n) => `Confirmation de votre commande ${n} — Atelier Nathalie Falck`,
      badge: 'Commande enregistrée',
      headline: 'Votre commande est enregistrée',
      intro: (n) => `Votre demande de commande ${n} a bien été enregistrée auprès de l’atelier de Nathalie Falck.`,
      closing: 'Nathalie vous recontactera personnellement sous 48 h avec les modalités de règlement et le calendrier précis.',
    },
    paid: {
      subject: (n) => `Paiement confirmé — Commande ${n}`,
      badge: 'Règlement confirmé',
      headline: 'Votre règlement a bien été reçu',
      intro: (n) => `Nous vous confirmons la bonne réception de votre règlement pour la commande ${n}.`,
      closing: 'Votre œuvre est désormais officiellement réservée / en cours de préparation à l’atelier avec son certificat d’authenticité signé.',
    },
    shipped: {
      subject: (n) => `Votre œuvre est expédiée — Commande ${n}`,
      badge: 'Expédiée avec assurance',
      headline: 'Votre œuvre est en route',
      intro: (n) => `Votre commande ${n} a été emballée sur mesure à l’atelier et confiée au transporteur.`,
      closing: 'Nous vous souhaitons une très belle découverte lors de la réception.',
    },
    statusUpdate: {
      subject: (n, s) => `Commande ${n} — ${s}`,
      badge: 'Suivi de commande',
      headline: 'Mise à jour de votre commande',
      intro: (n) => `Le statut de votre commande ${n} vient d’être mis à jour par l’atelier.`,
      closing: 'Nathalie reste à votre écoute pour toute question.',
    },
    statuses: {
      pending_payment: 'Paiement en cours',
      awaiting_transfer: 'Virement attendu',
      payment_mismatch: 'Vérification du règlement',
      paid: 'Payée',
      preparing: 'En préparation à l’atelier',
      shipped: 'Expédiée',
      delivered: 'Livrée',
      completed: 'Terminée',
      cancelled: 'Annulée',
      refunded: 'Remboursée',
    },
  },
  en: {
    studioTag: 'Atelier Nathalie Falck · Strasbourg',
    greeting: (n) => (n ? `Hello ${n},` : 'Hello,'),
    worksLabel: 'Artworks',
    totalLabel: 'Total (incl. VAT)',
    paymentLabel: 'Payment method',
    payTransfer: 'Bank transfer (100% upon order)',
    payPaypal: 'PayPal (100% upon order)',
    payStripe: 'Card payment',
    codeTitle: 'Your personal secure tracking code',
    codeHint: 'Keep this code safely: it lets you check your order status and details anytime without creating an account.',
    trackLink: 'Track my order',
    carrierLabel: 'Carrier',
    trackingNumberLabel: 'Tracking number',
    replyHint: 'You may reply directly to this email to reach Nathalie.',
    visitGallery: 'Visit the gallery',
    created: {
      subject: (n) => `Order confirmation ${n} — Atelier Nathalie Falck`,
      badge: 'Order received',
      headline: 'Your order has been registered',
      intro: (n) => `Your order ${n} has been registered with Nathalie Falck’s studio.`,
      closing: 'Nathalie will contact you personally within 48 hours with payment details and schedule.',
    },
    paid: {
      subject: (n) => `Payment confirmed — Order ${n}`,
      badge: 'Payment confirmed',
      headline: 'Your payment has been received',
      intro: (n) => `We confirm receipt of your payment for order ${n}.`,
      closing: 'Your piece is now being prepared at the studio along with its signed certificate of authenticity.',
    },
    shipped: {
      subject: (n) => `Your artwork has shipped — Order ${n}`,
      badge: 'Insured shipment',
      headline: 'Your artwork is on its way',
      intro: (n) => `Your order ${n} has been custom-packed at the studio and handed over to the carrier.`,
      closing: 'We hope you enjoy discovering your piece upon arrival.',
    },
    statusUpdate: {
      subject: (n, s) => `Order ${n} — ${s}`,
      badge: 'Order update',
      headline: 'Update on your order',
      intro: (n) => `The status of your order ${n} has just been updated by the studio.`,
      closing: 'Nathalie remains at your disposal for any question.',
    },
    statuses: {
      pending_payment: 'Payment pending',
      awaiting_transfer: 'Awaiting bank transfer',
      payment_mismatch: 'Payment under review',
      paid: 'Paid',
      preparing: 'Preparing in studio',
      shipped: 'Shipped',
      delivered: 'Delivered',
      completed: 'Completed',
      cancelled: 'Cancelled',
      refunded: 'Refunded',
    },
  },
  de: {
    studioTag: 'Atelier Nathalie Falck · Straßburg',
    greeting: (n) => (n ? `Guten Tag ${n},` : 'Guten Tag,'),
    worksLabel: 'Werke',
    totalLabel: 'Gesamtbetrag (inkl. MwSt.)',
    paymentLabel: 'Zahlungsart',
    payTransfer: 'Banküberweisung (100 % bei Bestellung)',
    payPaypal: 'PayPal (100 % bei Bestellung)',
    payStripe: 'Kartenzahlung',
    codeTitle: 'Ihr persönlicher Tracking-Code',
    codeHint: 'Bewahren Sie diesen Code sicher auf: Damit verfolgen Sie Ihre Bestellung jederzeit ohne Konto.',
    trackLink: 'Bestellung verfolgen',
    carrierLabel: 'Versanddienstleister',
    trackingNumberLabel: 'Sendungsnummer',
    replyHint: 'Sie können direkt auf diese E-Mail antworten, um Nathalie zu schreiben.',
    visitGallery: 'Galerie besuchen',
    created: {
      subject: (n) => `Bestellbestätigung ${n} — Atelier Nathalie Falck`,
      badge: 'Bestellung eingegangen',
      headline: 'Ihre Bestellung wurde registriert',
      intro: (n) => `Ihre Bestellung ${n} wurde im Atelier von Nathalie Falck aufgenommen.`,
      closing: 'Nathalie meldet sich innerhalb von 48 Stunden persönlich bei Ihnen.',
    },
    paid: {
      subject: (n) => `Zahlung bestätigt — Bestellung ${n}`,
      badge: 'Zahlung eingegangen',
      headline: 'Ihre Zahlung ist eingegangen',
      intro: (n) => `Wir bestätigen den Zahlungseingang für Ihre Bestellung ${n}.`,
      closing: 'Ihr Werk wird nun im Atelier mit signiertem Echtheitszertifikat vorbereitet.',
    },
    shipped: {
      subject: (n) => `Ihr Werk wurde versandt — Bestellung ${n}`,
      badge: 'Versicherter Versand',
      headline: 'Ihr Werk ist unterwegs',
      intro: (n) => `Ihre Bestellung ${n} wurde maßgefertigt verpackt und dem Transportdienst übergeben.`,
      closing: 'Wir wünschen Ihnen viel Freude beim Auspacken.',
    },
    statusUpdate: {
      subject: (n, s) => `Bestellung ${n} — ${s}`,
      badge: 'Bestellstatus',
      headline: 'Aktualisierung Ihrer Bestellung',
      intro: (n) => `Der Status Ihrer Bestellung ${n} wurde vom Atelier aktualisiert.`,
      closing: 'Bei Fragen steht Ihnen Nathalie gerne zur Verfügung.',
    },
    statuses: {
      pending_payment: 'Zahlung ausstehend',
      awaiting_transfer: 'Überweisung erwartet',
      payment_mismatch: 'Zahlungsprüfung',
      paid: 'Bezahlt',
      preparing: 'In Vorbereitung im Atelier',
      shipped: 'Versandt',
      delivered: 'Zugestellt',
      completed: 'Abgeschlossen',
      cancelled: 'Storniert',
      refunded: 'Erstattet',
    },
  },
  es: {
    studioTag: 'Atelier Nathalie Falck · Estrasburgo',
    greeting: (n) => (n ? `Hola ${n},` : 'Hola,'),
    worksLabel: 'Obras',
    totalLabel: 'Importe total (IVA incl.)',
    paymentLabel: 'Forma de pago',
    payTransfer: 'Transferencia bancaria (100 % al pedir)',
    payPaypal: 'PayPal (100 % al pedir)',
    payStripe: 'Tarjeta bancaria',
    codeTitle: 'Su código personal de seguimiento seguro',
    codeHint: 'Guarde este código: le permite consultar el estado de su pedido en cualquier momento sin crear cuenta.',
    trackLink: 'Seguir mi pedido',
    carrierLabel: 'Transportista',
    trackingNumberLabel: 'Número de seguimiento',
    replyHint: 'Puede responder directamente a este correo para escribir a Nathalie.',
    visitGallery: 'Visitar la galería',
    created: {
      subject: (n) => `Confirmación de pedido ${n} — Atelier Nathalie Falck`,
      badge: 'Pedido registrado',
      headline: 'Su pedido ha sido registrado',
      intro: (n) => `Su pedido ${n} ha sido registrado en el taller de Nathalie Falck.`,
      closing: 'Nathalie se pondrá en contacto personalmente en menos de 48 h.',
    },
    paid: {
      subject: (n) => `Pago confirmado — Pedido ${n}`,
      badge: 'Pago recibido',
      headline: 'Hemos recibido su pago',
      intro: (n) => `Confirmamos la recepción de su pago para el pedido ${n}.`,
      closing: 'Su obra se prepara ahora en el taller junto con su certificado de autenticidad firmado.',
    },
    shipped: {
      subject: (n) => `Su obra ha sido enviada — Pedido ${n}`,
      badge: 'Envío asegurado',
      headline: 'Su obra está en camino',
      intro: (n) => `Su pedido ${n} ha sido embalado a medida y entregado al transportista.`,
      closing: 'Le deseamos una maravillosa recepción.',
    },
    statusUpdate: {
      subject: (n, s) => `Pedido ${n} — ${s}`,
      badge: 'Seguimiento',
      headline: 'Actualización de su pedido',
      intro: (n) => `El taller acaba de actualizar el estado de su pedido ${n}.`,
      closing: 'Nathalie queda a su disposición para cualquier consulta.',
    },
    statuses: {
      pending_payment: 'Pago pendiente',
      awaiting_transfer: 'Esperando transferencia',
      payment_mismatch: 'Pago en revisión',
      paid: 'Pagado',
      preparing: 'En preparación en el taller',
      shipped: 'Enviado',
      delivered: 'Entregado',
      completed: 'Finalizado',
      cancelled: 'Cancelado',
      refunded: 'Reembolsado',
    },
  },
  it: {
    studioTag: 'Atelier Nathalie Falck · Strasburgo',
    greeting: (n) => (n ? `Buongiorno ${n},` : 'Buongiorno,'),
    worksLabel: 'Opere',
    totalLabel: 'Totale (IVA incl.)',
    paymentLabel: 'Metodo di pagamento',
    payTransfer: 'Bonifico bancario (100% all’ordine)',
    payPaypal: 'PayPal (100% all’ordine)',
    payStripe: 'Carta di credito',
    codeTitle: 'Il suo codice personale di tracciamento',
    codeHint: 'Conservi questo codice: le permette di consultare l’avanzamento dell’ordine senza creare un account.',
    trackLink: 'Segui il mio ordine',
    carrierLabel: 'Corriere',
    trackingNumberLabel: 'Numero di tracciamento',
    replyHint: 'Può rispondere direttamente a questa email per scrivere a Nathalie.',
    visitGallery: 'Visita la galleria',
    created: {
      subject: (n) => `Conferma ordine ${n} — Atelier Nathalie Falck`,
      badge: 'Ordine registrato',
      headline: 'Il suo ordine è stato registrato',
      intro: (n) => `Il suo ordine ${n} è stato registrato presso l’atelier di Nathalie Falck.`,
      closing: 'Nathalie la ricontatterà personalmente entro 48 ore.',
    },
    paid: {
      subject: (n) => `Pagamento confermato — Ordine ${n}`,
      badge: 'Pagamento ricevuto',
      headline: 'Il suo pagamento è stato ricevuto',
      intro: (n) => `Confermiamo la ricezione del pagamento per l’ordine ${n}.`,
      closing: 'La sua opera è ora in preparazione in atelier con il certificato di autenticità firmato.',
    },
    shipped: {
      subject: (n) => `La sua opera è stata spedita — Ordine ${n}`,
      badge: 'Spedizione assicurata',
      headline: 'La sua opera è in viaggio',
      intro: (n) => `Il suo ordine ${n} è stato imballato su misura e affidato al corriere.`,
      closing: 'Le auguriamo una splendida scoperta alla consegna.',
    },
    statusUpdate: {
      subject: (n, s) => `Ordine ${n} — ${s}`,
      badge: 'Stato ordine',
      headline: 'Aggiornamento del suo ordine',
      intro: (n) => `Lo stato del suo ordine ${n} è stato aggiornato dall’atelier.`,
      closing: 'Nathalie resta a sua disposizione per qualsiasi domanda.',
    },
    statuses: {
      pending_payment: 'Pagamento in corso',
      awaiting_transfer: 'In attesa di bonifico',
      payment_mismatch: 'Verifica pagamento',
      paid: 'Pagato',
      preparing: 'In preparazione in atelier',
      shipped: 'Spedito',
      delivered: 'Consegnato',
      completed: 'Completato',
      cancelled: 'Annullato',
      refunded: 'Rimborsato',
    },
  },
  ru: {
    studioTag: 'Мастерская Натали Фальк · Страсбург',
    greeting: (n) => (n ? `Здравствуйте, ${n}!` : 'Здравствуйте!'),
    worksLabel: 'Работы',
    totalLabel: 'Итого (с НДС)',
    paymentLabel: 'Способ оплаты',
    payTransfer: 'Банковский перевод (100% при заказе)',
    payPaypal: 'PayPal (100% при заказе)',
    payStripe: 'Банковская карта',
    codeTitle: 'Ваш персональный код отслеживания',
    codeHint: 'Сохраните этот код: он позволяет в любой момент проверить статус заказа без регистрации.',
    trackLink: 'Отследить заказ',
    carrierLabel: 'Служба доставки',
    trackingNumberLabel: 'Трек-номер',
    replyHint: 'Вы можете ответить прямо на это письмо, чтобы связаться с Натали.',
    visitGallery: 'Перейти в галерею',
    created: {
      subject: (n) => `Подтверждение заказа ${n} — Atelier Nathalie Falck`,
      badge: 'Заказ оформлен',
      headline: 'Ваш заказ зарегистрирован',
      intro: (n) => `Ваш заказ ${n} успешно зарегистрирован в мастерской Натали Фальк.`,
      closing: 'Натали свяжется с вами лично в течение 48 часов.',
    },
    paid: {
      subject: (n) => `Оплата подтверждена — Заказ ${n}`,
      badge: 'Оплата получена',
      headline: 'Оплата успешно получена',
      intro: (n) => `Мы подтверждаем получение оплаты по заказу ${n}.`,
      closing: 'Ваша работа готовится в мастерской вместе с подписанным сертификатом подлинности.',
    },
    shipped: {
      subject: (n) => `Ваша картина отправлена — Заказ ${n}`,
      badge: 'Застрахованная доставка',
      headline: 'Ваша картина в пути',
      intro: (n) => `Ваш заказ ${n} надёжно упакован в мастерской и передан в службу доставки.`,
      closing: 'Желаем вам прекрасных впечатлений при получении.',
    },
    statusUpdate: {
      subject: (n, s) => `Заказ ${n} — ${s}`,
      badge: 'Статус заказа',
      headline: 'Обновление статуса заказа',
      intro: (n) => `Статус вашего заказа ${n} обновлён мастерской.`,
      closing: 'Натали всегда на связи, если у вас появятся вопросы.',
    },
    statuses: {
      pending_payment: 'Ожидается оплата',
      awaiting_transfer: 'Ожидается перевод',
      payment_mismatch: 'Проверка оплаты',
      paid: 'Оплачен',
      preparing: 'В подготовке в мастерской',
      shipped: 'Отправлен',
      delivered: 'Доставлен',
      completed: 'Завершён',
      cancelled: 'Отменён',
      refunded: 'Возврат',
    },
  },
  zh: {
    studioTag: 'Nathalie Falck 工作室 · 斯特拉斯堡',
    greeting: (n) => (n ? `您好 ${n}，` : '您好，'),
    worksLabel: '作品明细',
    totalLabel: '总金额（含税）',
    paymentLabel: '付款方式',
    payTransfer: '银行转账（下单时支付 100%）',
    payPaypal: 'PayPal（下单时支付 100%）',
    payStripe: '银行卡支付',
    codeTitle: '您的专属安全查询码',
    codeHint: '请妥善保存此查询码，无需注册账户即可随时查询订单状态与物流信息。',
    trackLink: '查询我的订单',
    carrierLabel: '承运商',
    trackingNumberLabel: '物流单号',
    replyHint: '您可以直接回复此邮件，与 Nathalie 保持联系。',
    visitGallery: '访问画廊网站',
    created: {
      subject: (n) => `订单确认 ${n} — Atelier Nathalie Falck`,
      badge: '订单已登记',
      headline: '您的订单已成功登记',
      intro: (n) => `您的订单 ${n} 已在 Nathalie Falck 工作室登记。`,
      closing: 'Nathalie 将在 48 小时内亲自与您联系确认付款与交付安排。',
    },
    paid: {
      subject: (n) => `付款已确认 — 订单 ${n}`,
      badge: '已确认收款',
      headline: '我们已收到您的付款',
      intro: (n) => `我们已确认收到您订单 ${n} 的款项。`,
      closing: '工作室正在为您精心准备作品及艺术家亲笔签名的真品证书。',
    },
    shipped: {
      subject: (n) => `您的作品已发出 — 订单 ${n}`,
      badge: '保价运输中',
      headline: '您的作品正在途中',
      intro: (n) => `您的订单 ${n} 已在工作室完成定制包装并交由承运商发出。`,
      closing: '祝您开箱愉快，期待作品点亮您的空间。',
    },
    statusUpdate: {
      subject: (n, s) => `订单 ${n} — ${s}`,
      badge: '订单更新',
      headline: '您的订单状态已更新',
      intro: (n) => `工作室刚刚更新了您订单 ${n} 的最新状态。`,
      closing: '如有任何疑问，欢迎随时回复此邮件。',
    },
    statuses: {
      pending_payment: '待付款',
      awaiting_transfer: '等待银行转账',
      payment_mismatch: '款项核对中',
      paid: '已付款',
      preparing: '工作室准备中',
      shipped: '已发货',
      delivered: '已送达',
      completed: '已完成',
      cancelled: '已取消',
      refunded: '已退款',
    },
  },
};

function wrapGalleryShell(params: {
  lang: SupportedLang;
  t: GalleryStrings;
  headline: string;
  badge: string;
  bodyHtml: string;
  siteUrl: string;
}): string {
  return `<!doctype html>
<html lang="${params.lang}">
  <body style="margin: 0; padding: 24px 12px; background-color: #f4f2ee; font-family: Georgia, 'Times New Roman', serif; color: #1c1917;">
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width: 620px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e5e1d8;">
      <tr>
        <td style="padding: 28px 32px 20px; border-bottom: 1px solid #e5e1d8; background-color: #faf9f6;">
          <p style="margin: 0 0 8px; font-family: Arial, sans-serif; font-size: 11px; text-transform: uppercase; letter-spacing: 0.16em; color: #9a7b3e;">
            ${esc(params.t.studioTag)}
          </p>
          <h1 style="margin: 0; font-size: 26px; font-weight: normal; line-height: 1.25; color: #1c1917;">
            ${esc(params.headline)}
          </h1>
          <div style="margin-top: 14px; display: inline-block; padding: 6px 12px; background-color: #f8f4ea; border: 1px solid #9a7b3e; font-family: Arial, sans-serif; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #9a7b3e;">
            ${esc(params.badge)}
          </div>
        </td>
      </tr>
      <tr>
        <td style="padding: 28px 32px 22px; font-size: 15px; line-height: 1.65; color: #292524;">
          ${params.bodyHtml}
        </td>
      </tr>
      <tr>
        <td style="padding: 20px 32px 28px; border-top: 1px solid #e5e1d8; background-color: #faf9f6; font-family: Arial, sans-serif; font-size: 12px; color: #78716c;">
          <p style="margin: 0 0 8px;">${esc(params.t.replyHint)}</p>
          <p style="margin: 0;">
            ${esc(params.t.studioTag)} · 19 Boulevard de Nancy, 67000 Strasbourg ·
            <a href="${esc(params.siteUrl)}" style="color: #9a7b3e; text-decoration: underline;">${esc(params.t.visitGallery)}</a>
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function renderRowsHtml(rows: Array<[string, string]>): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border: 1px solid #e7e5e4; border-collapse: collapse; font-family: Arial, sans-serif; margin: 18px 0;">
    ${rows
      .map(
        ([label, val]) => `<tr>
          <td style="padding: 10px 14px; border-bottom: 1px solid #e7e5e4; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #78716c; width: 38%; vertical-align: top;">${esc(label)}</td>
          <td style="padding: 10px 14px; border-bottom: 1px solid #e7e5e4; font-size: 14px; color: #1c1917; vertical-align: top;">${esc(val)}</td>
        </tr>`
      )
      .join('')}
  </table>`;
}

export function renderOrderCreatedEmail(params: {
  lang?: string;
  customerName: string;
  orderNumber: string;
  items: string[];
  paymentMethod: 'transfer' | 'paypal' | 'stripe';
  accessCode: string;
  siteUrl: string;
}): { subject: string; html: string; text: string } {
  const lang = normalizeLang(params.lang);
  const t = STRINGS[lang];
  const trackingUrl = `${params.siteUrl.replace(/\/$/, '')}/suivi`;
  const payText =
    params.paymentMethod === 'paypal' ? t.payPaypal : params.paymentMethod === 'stripe' ? t.payStripe : t.payTransfer;

  const bodyHtml = `
    <p style="margin: 0 0 14px;">${esc(t.greeting(params.customerName))}</p>
    <p style="margin: 0 0 16px;">${esc(t.created.intro(params.orderNumber))}</p>
    ${renderRowsHtml([
      [t.worksLabel, params.items.join(' · ')],
      [t.paymentLabel, payText],
    ])}
    <div style="margin: 22px 0; padding: 18px 20px; background-color: #fafaf9; border-left: 3px solid #c8a96e;">
      <p style="margin: 0 0 6px; font-family: Arial, sans-serif; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #78716c;">
        ${esc(t.codeTitle)}
      </p>
      <p style="margin: 0; font-family: monospace; font-size: 20px; letter-spacing: 0.14em; font-weight: bold; color: #1c1917;">
        ${esc(params.accessCode)}
      </p>
      <p style="margin: 10px 0 0; font-family: Arial, sans-serif; font-size: 12px; color: #57534e;">
        ${esc(t.codeHint)} <a href="${esc(trackingUrl)}" style="color: #9a7b3e; text-decoration: underline;">${esc(t.trackLink)}</a>
      </p>
    </div>
    <p style="margin: 0; font-family: Arial, sans-serif; font-size: 13px; color: #57534e;">${esc(t.created.closing)}</p>
  `;

  return {
    subject: t.created.subject(params.orderNumber),
    html: wrapGalleryShell({ lang, t, headline: t.created.headline, badge: t.created.badge, bodyHtml, siteUrl: params.siteUrl }),
    text: [
      t.greeting(params.customerName),
      '',
      t.created.intro(params.orderNumber),
      `${t.worksLabel} : ${params.items.join(', ')}`,
      `${t.paymentLabel} : ${payText}`,
      '',
      `${t.codeTitle} : ${params.accessCode}`,
      `${t.trackLink} : ${trackingUrl}`,
      '',
      t.created.closing,
    ].join('\n'),
  };
}

export function renderPaymentConfirmedEmail(params: {
  lang?: string;
  customerName: string;
  orderNumber: string;
  items: string[];
  totalCents: number;
  siteUrl: string;
}): { subject: string; html: string; text: string } {
  const lang = normalizeLang(params.lang);
  const t = STRINGS[lang];
  const rows: Array<[string, string]> = [[t.worksLabel, params.items.join(' · ')]];
  if (params.totalCents > 0) rows.push([t.totalLabel, formatEurCents(params.totalCents)]);

  const bodyHtml = `
    <p style="margin: 0 0 14px;">${esc(t.greeting(params.customerName))}</p>
    <p style="margin: 0 0 16px;">${esc(t.paid.intro(params.orderNumber))}</p>
    ${renderRowsHtml(rows)}
    <p style="margin: 0; font-family: Arial, sans-serif; font-size: 13px; color: #57534e;">${esc(t.paid.closing)}</p>
  `;

  return {
    subject: t.paid.subject(params.orderNumber),
    html: wrapGalleryShell({ lang, t, headline: t.paid.headline, badge: t.paid.badge, bodyHtml, siteUrl: params.siteUrl }),
    text: [
      t.greeting(params.customerName),
      '',
      t.paid.intro(params.orderNumber),
      `${t.worksLabel} : ${params.items.join(', ')}`,
      params.totalCents > 0 ? `${t.totalLabel} : ${formatEurCents(params.totalCents)}` : '',
      '',
      t.paid.closing,
    ]
      .filter(Boolean)
      .join('\n'),
  };
}

export function renderShipmentEmail(params: {
  lang?: string;
  customerName: string;
  orderNumber: string;
  items: string[];
  carrier: string;
  trackingNumber: string;
  siteUrl: string;
}): { subject: string; html: string; text: string } {
  const lang = normalizeLang(params.lang);
  const t = STRINGS[lang];

  const bodyHtml = `
    <p style="margin: 0 0 14px;">${esc(t.greeting(params.customerName))}</p>
    <p style="margin: 0 0 16px;">${esc(t.shipped.intro(params.orderNumber))}</p>
    ${renderRowsHtml([
      [t.worksLabel, params.items.join(' · ')],
      [t.carrierLabel, params.carrier],
      [t.trackingNumberLabel, params.trackingNumber],
    ])}
    <p style="margin: 0; font-family: Arial, sans-serif; font-size: 13px; color: #57534e;">${esc(t.shipped.closing)}</p>
  `;

  return {
    subject: t.shipped.subject(params.orderNumber),
    html: wrapGalleryShell({ lang, t, headline: t.shipped.headline, badge: t.shipped.badge, bodyHtml, siteUrl: params.siteUrl }),
    text: [
      t.greeting(params.customerName),
      '',
      t.shipped.intro(params.orderNumber),
      `${t.worksLabel} : ${params.items.join(', ')}`,
      `${t.carrierLabel} : ${params.carrier}`,
      `${t.trackingNumberLabel} : ${params.trackingNumber}`,
      '',
      t.shipped.closing,
    ].join('\n'),
  };
}

export function renderStatusUpdateEmail(params: {
  lang?: string;
  customerName: string;
  orderNumber: string;
  items: string[];
  status: string;
  siteUrl: string;
}): { subject: string; html: string; text: string } {
  const lang = normalizeLang(params.lang);
  const t = STRINGS[lang];
  const statusLabel = t.statuses[params.status] ?? params.status;

  const bodyHtml = `
    <p style="margin: 0 0 14px;">${esc(t.greeting(params.customerName))}</p>
    <p style="margin: 0 0 16px;">${esc(t.statusUpdate.intro(params.orderNumber))}</p>
    ${renderRowsHtml([
      [t.worksLabel, params.items.join(' · ')],
      [t.statusUpdate.badge, statusLabel],
    ])}
    <p style="margin: 0; font-family: Arial, sans-serif; font-size: 13px; color: #57534e;">${esc(t.statusUpdate.closing)}</p>
  `;

  return {
    subject: t.statusUpdate.subject(params.orderNumber, statusLabel),
    html: wrapGalleryShell({ lang, t, headline: t.statusUpdate.headline, badge: statusLabel, bodyHtml, siteUrl: params.siteUrl }),
    text: [
      t.greeting(params.customerName),
      '',
      t.statusUpdate.intro(params.orderNumber),
      `${t.worksLabel} : ${params.items.join(', ')}`,
      `${statusLabel}`,
      '',
      t.statusUpdate.closing,
    ].join('\n'),
  };
}
