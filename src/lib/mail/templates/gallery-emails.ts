import { formatEurCents } from '@/lib/invoice';
import {
  applyOrderToken,
  type EditableEmailStage,
  type EmailTemplateOverrides,
  type StageOverride,
} from './overrides';

export type EmailLang = 'fr' | 'en';

export const ARTIST_PHONE_DISPLAY = '+33 6 62 11 41 47';
export const ARTIST_PHONE_HREF = 'tel:+33662114147';
export const ARTIST_WEBSITE_DISPLAY = 'www.nathaliefalck.fr';
export const ARTIST_WEBSITE_URL = 'https://www.nathaliefalck.fr';
export const ARTIST_ADDRESS = '19 Boulevard de Nancy · 67000 Strasbourg, France';

function esc(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * French if the customer is French ('fr'), otherwise English by default.
 */
export function resolveEmailLang(raw?: string | null): EmailLang {
  const code = String(raw ?? 'fr').trim().toLowerCase().slice(0, 2);
  return code === 'fr' ? 'fr' : 'en';
}

export const normalizeLang = resolveEmailLang;

interface GalleryStrings {
  studioTag: string;
  greeting: (name: string) => string;
  worksLabel: string;
  orderNumberLabel: string;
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
  signOff: string;
  artistRole: string;
  phoneLabel: string;
  websiteLabel: string;
  replyHint: string;
  steps: [string, string, string, string, string];
  created: {
    subject: (n: string) => string;
    badge: string;
    headline: string;
    intro: (n: string) => string;
    detail: string;
    closing: string;
  };
  paid: {
    subject: (n: string) => string;
    badge: string;
    headline: string;
    intro: (n: string) => string;
    detail: string;
    closing: string;
  };
  preparing: {
    subject: (n: string) => string;
    badge: string;
    headline: string;
    intro: (n: string) => string;
    detail: string;
    closing: string;
  };
  shipped: {
    subject: (n: string) => string;
    badge: string;
    headline: string;
    intro: (n: string) => string;
    detail: string;
    closing: string;
  };
  delivered: {
    subject: (n: string) => string;
    badge: string;
    headline: string;
    intro: (n: string) => string;
    careTitle: string;
    careText: string;
    closing: string;
  };
  statusUpdate: {
    subject: (n: string, s: string) => string;
    badge: string;
    headline: string;
    intro: (n: string) => string;
    closing: string;
  };
  statuses: Record<string, string>;
  statusNotes: Record<string, string>;
}

const STRINGS: Record<EmailLang, GalleryStrings> = {
  fr: {
    studioTag: 'ATELIER NATHALIE FALCK · STRASBOURG',
    greeting: (n) => (n ? `Bonjour ${n},` : 'Bonjour,'),
    worksLabel: 'Œuvre(s)',
    orderNumberLabel: 'Référence',
    totalLabel: 'Montant TTC',
    paymentLabel: 'Mode de règlement',
    payTransfer: 'Virement bancaire (100 % à la commande)',
    payPaypal: 'PayPal (100 % à la commande)',
    payStripe: 'Carte bancaire',
    codeTitle: 'Votre code personnel de suivi sécurisé',
    codeHint:
      'Conservez ce code précieusement : il vous permet de suivre chaque étape de votre commande en toute sérénité, sans créer de compte.',
    trackLink: 'Suivre ma commande en ligne',
    carrierLabel: 'Transporteur',
    trackingNumberLabel: 'Numéro de suivi',
    signOff: 'Avec toute ma bienveillance et ma gratitude,',
    artistRole: 'Artiste peintre · Pièces uniques & œuvres vibratoires',
    phoneLabel: 'Téléphone / WhatsApp',
    websiteLabel: 'Site officiel',
    replyHint:
      'Vous pouvez répondre directement à cet email ou me contacter par téléphone pour toute question.',
    steps: ['Commande', 'Règlement', 'Atelier', 'Expédition', 'Livraison'],
    created: {
      subject: (n) => `Merci pour votre commande ${n} — Atelier Nathalie Falck`,
      badge: 'Étape 1 · Commande enregistrée',
      headline: 'Merci infiniment pour votre confiance',
      intro: (n) =>
        `Votre commande ${n} a bien été enregistrée à l’atelier. Je suis profondément touchée que vous ayez choisi d’accueillir l’une de mes œuvres dans votre espace.`,
      detail:
        'Je reviens personnellement vers vous sous 48 h pour vous transmettre les coordonnées de règlement ainsi que le calendrier précis de préparation ou de création.',
      closing:
        'Chaque toile est une pièce unique réalisée à la main, accompagnée de son certificat d’authenticité signé.',
    },
    paid: {
      subject: (n) => `Bonne réception de votre paiement — Commande ${n}`,
      badge: 'Étape 2 · Bonne réception de paiement',
      headline: 'Votre paiement a bien été reçu',
      intro: (n) =>
        `Je vous confirme avec gratitude la bonne réception de votre paiement pour la commande ${n}.`,
      detail:
        'Votre règlement est validé : votre œuvre vous est désormais officiellement attribuée et entre en préparation (ou en création sur mesure) à l’atelier de Strasbourg avec son certificat d’authenticité signé.',
      closing:
        'Je vous tiendrai personnellement informé(e) à chaque nouvelle étape, de la préparation de l’emballage jusqu’à la livraison chez vous.',
    },
    preparing: {
      subject: (n) => `Votre œuvre est en préparation à l’atelier — Commande ${n}`,
      badge: 'Étape 3 · Préparation à l’atelier',
      headline: 'Votre toile se prépare pour son voyage',
      intro: (n) =>
        `Je prends actuellement grand soin de préparer votre commande ${n} à l’atelier.`,
      detail:
        'Dernières vérifications sous la lumière du jour, rédaction et signature à la main de votre certificat d’authenticité, puis confection d’un emballage sur mesure haute protection pour préserver chaque relief.',
      closing:
        'Vous recevrez un nouvel email avec votre numéro de suivi dès sa remise au transporteur.',
    },
    shipped: {
      subject: (n) => `Votre œuvre est en route — Commande ${n}`,
      badge: 'Étape 4 · Expédiée avec assurance',
      headline: 'Votre toile vient de quitter l’atelier',
      intro: (n) =>
        `Quelle joie de vous annoncer que votre commande ${n} a été emballée avec le plus grand soin et confiée au transporteur avec assurance.`,
      detail:
        'À la réception, prenez simplement un moment calme pour ouvrir le colis délicatement en évitant tout objet tranchant près de la toile.',
      closing:
        'Je vous souhaite une merveilleuse rencontre avec votre œuvre lors de son ouverture.',
    },
    delivered: {
      subject: (n) => `Votre œuvre est bien arrivée — Commande ${n}`,
      badge: 'Étape 5 · Livrée',
      headline: 'Belle installation dans votre espace',
      intro: (n) =>
        `Votre commande ${n} est désormais arrivée chez vous. J’espère de tout cœur que cette toile vous apporte autant de lumière, de paix et d’harmonie que j’ai eu de joie à la créer.`,
      careTitle: 'Prendre soin de votre toile',
      careText:
        'Dépoussiérez délicatement les reliefs à l’aide d’un chiffon doux et sec, sans produit chimique, et privilégiez une lumière naturelle indirecte afin de préserver tout l’éclat des pigments et de la feuille d’or.',
      closing:
        'Si le cœur vous en dit, je serais ravie de recevoir une photo de l’œuvre une fois installée chez vous !',
    },
    statusUpdate: {
      subject: (n, s) => `Commande ${n} — ${s} · Atelier Nathalie Falck`,
      badge: 'Suivi de commande',
      headline: 'Nouvelle étape pour votre commande',
      intro: (n) =>
        `Je vous informe que le statut de votre commande ${n} vient d’être mis à jour à l’atelier.`,
      closing: 'Je reste bien entendu à votre entière disposition si vous avez la moindre question.',
    },
    statuses: {
      pending_payment: 'Paiement en attente',
      awaiting_transfer: 'En attente de votre virement',
      payment_mismatch: 'Vérification du règlement en cours',
      paid: 'Règlement confirmé',
      preparing: 'En préparation à l’atelier',
      shipped: 'Expédiée avec assurance',
      delivered: 'Livrée',
      completed: 'Commande clôturée',
      cancelled: 'Commande annulée',
      refunded: 'Commande remboursée',
    },
    statusNotes: {
      awaiting_transfer:
        'Votre œuvre reste réservée le temps de la réception de votre virement bancaire. Dès réception, je vous enverrai la confirmation immédiatement.',
      completed:
        'Merci encore chaleureusement pour votre confiance et votre accueil de mon travail.',
      cancelled:
        'Votre commande a bien été annulée conformément à nos échanges. N’hésitez pas à me contacter si je peux vous accompagner autrement.',
      refunded:
        'Le remboursement de votre commande a bien été enregistré par l’atelier.',
      payment_mismatch:
        'Une petite vérification est en cours concernant votre règlement ; je reviens vers vous très rapidement.',
    },
  },
  en: {
    studioTag: 'ATELIER NATHALIE FALCK · STRASBOURG, FRANCE',
    greeting: (n) => (n ? `Dear ${n},` : 'Hello,'),
    worksLabel: 'Artwork(s)',
    orderNumberLabel: 'Order reference',
    totalLabel: 'Total (incl. VAT)',
    paymentLabel: 'Payment method',
    payTransfer: 'Bank transfer (100% upon order)',
    payPaypal: 'PayPal (100% upon order)',
    payStripe: 'Card payment',
    codeTitle: 'Your personal secure tracking code',
    codeHint:
      'Please keep this code safely: it lets you follow every step of your order online at any time, without creating an account.',
    trackLink: 'Track my order online',
    carrierLabel: 'Carrier',
    trackingNumberLabel: 'Tracking number',
    signOff: 'With warmth and gratitude,',
    artistRole: 'Visual artist · One-of-a-kind relief & vibrational paintings',
    phoneLabel: 'Phone / WhatsApp',
    websiteLabel: 'Official website',
    replyHint:
      'You may reply directly to this email or reach out by phone whenever you have a question.',
    steps: ['Order', 'Payment', 'Studio', 'Shipped', 'Delivered'],
    created: {
      subject: (n) => `Thank you for your order ${n} — Atelier Nathalie Falck`,
      badge: 'Step 1 · Order received',
      headline: 'Thank you warmly for your trust',
      intro: (n) =>
        `Your order ${n} has been registered at the studio. I am deeply grateful that you have chosen to welcome one of my artworks into your home.`,
      detail:
        'I will personally get back to you within 48 hours with the payment details and the exact preparation or bespoke creation timeline.',
      closing:
        'Every canvas is a one-of-a-kind handmade piece, accompanied by its hand-signed certificate of authenticity.',
    },
    paid: {
      subject: (n) => `Payment receipt confirmed — Order ${n}`,
      badge: 'Step 2 · Payment receipt confirmed',
      headline: 'Your payment has been safely received',
      intro: (n) =>
        `I am delighted to confirm the safe receipt of your payment for order ${n}.`,
      detail:
        'Your payment is validated: your artwork is now officially yours and entering its preparation (or bespoke creation) phase at my studio in Strasbourg, complete with its hand-signed certificate of authenticity.',
      closing:
        'I will personally keep you updated at every milestone, from protective custom packaging all the way to delivery.',
    },
    preparing: {
      subject: (n) => `Your artwork is being prepared in the studio — Order ${n}`,
      badge: 'Step 3 · Studio preparation',
      headline: 'Your canvas is getting ready for its journey',
      intro: (n) =>
        `I am currently taking great care preparing your order ${n} at the studio.`,
      detail:
        'Final inspection in natural daylight, hand-signing your certificate of authenticity, and crafting custom high-protection packaging to keep every relief texture safe.',
      closing:
        'You will receive another email with your tracking number as soon as the carrier collects your parcel.',
    },
    shipped: {
      subject: (n) => `Your artwork is on its way — Order ${n}`,
      badge: 'Step 4 · Insured shipment',
      headline: 'Your painting has just left the studio',
      intro: (n) =>
        `I am thrilled to let you know that your order ${n} has been custom-packed with utmost care and handed over to our insured carrier.`,
      detail:
        'Upon arrival, please take a quiet moment to unpack gently, keeping sharp blades away from the canvas surface.',
      closing:
        'I wish you a wonderful first encounter with your artwork when you unbox it.',
    },
    delivered: {
      subject: (n) => `Your artwork has arrived — Order ${n}`,
      badge: 'Step 5 · Delivered',
      headline: 'Wishing you joy as you welcome your piece',
      intro: (n) =>
        `Your order ${n} has now arrived. I wholeheartedly hope this painting brings as much light, serenity, and harmony to your space as I felt while creating it.`,
      careTitle: 'Caring for your artwork',
      careText:
        'Gently dust the relief texture with a soft dry cloth without cleaning products, and prefer soft natural light away from prolonged harsh direct sun to preserve the pigments and gold leaf.',
      closing:
        'If you ever feel like sharing a photo once it is hung in your home, it would truly brighten my day.',
    },
    statusUpdate: {
      subject: (n, s) => `Order ${n} — ${s} · Atelier Nathalie Falck`,
      badge: 'Order update',
      headline: 'An update on your order',
      intro: (n) =>
        `This is a gentle note to let you know that the status of your order ${n} has been updated at the studio.`,
      closing: 'I remain warmly at your disposal for any question.',
    },
    statuses: {
      pending_payment: 'Payment pending',
      awaiting_transfer: 'Awaiting your bank transfer',
      payment_mismatch: 'Payment under review',
      paid: 'Payment confirmed',
      preparing: 'Preparing in the studio',
      shipped: 'Shipped with insurance',
      delivered: 'Delivered',
      completed: 'Order completed',
      cancelled: 'Order cancelled',
      refunded: 'Order refunded',
    },
    statusNotes: {
      awaiting_transfer:
        'Your artwork remains reserved while we await your bank transfer. As soon as it arrives, I will send your confirmation right away.',
      completed:
        'Thank you once again for your trust and for welcoming my work into your space.',
      cancelled:
        'Your order has been cancelled as agreed. Please feel free to reach out anytime if I can assist you with another piece.',
      refunded:
        'Your refund has been recorded by the studio.',
      payment_mismatch:
        'A quick verification is underway regarding your payment; I will get back to you very shortly.',
    },
  },
};

export function getDefaultStageCopy(lang: EmailLang, stage: EditableEmailStage): Required<StageOverride> {
  const t = STRINGS[lang];
  if (stage === 'created') {
    return {
      subject: t.created.subject('{orderNumber}'),
      badge: t.created.badge,
      headline: t.created.headline,
      intro: t.created.intro('{orderNumber}'),
      detail: t.created.detail,
      closing: t.created.closing,
    };
  }
  if (stage === 'paid') {
    return {
      subject: t.paid.subject('{orderNumber}'),
      badge: t.paid.badge,
      headline: t.paid.headline,
      intro: t.paid.intro('{orderNumber}'),
      detail: t.paid.detail,
      closing: t.paid.closing,
    };
  }
  if (stage === 'preparing') {
    return {
      subject: t.preparing.subject('{orderNumber}'),
      badge: t.preparing.badge,
      headline: t.preparing.headline,
      intro: t.preparing.intro('{orderNumber}'),
      detail: t.preparing.detail,
      closing: t.preparing.closing,
    };
  }
  if (stage === 'shipped') {
    return {
      subject: t.shipped.subject('{orderNumber}'),
      badge: t.shipped.badge,
      headline: t.shipped.headline,
      intro: t.shipped.intro('{orderNumber}'),
      detail: t.shipped.detail,
      closing: t.shipped.closing,
    };
  }
  return {
    subject: t.delivered.subject('{orderNumber}'),
    badge: t.delivered.badge,
    headline: t.delivered.headline,
    intro: t.delivered.intro('{orderNumber}'),
    detail: t.delivered.careText,
    closing: t.delivered.closing,
  };
}

export function getDefaultSignOff(lang: EmailLang): string {
  return STRINGS[lang].signOff;
}

function resolveStage(
  lang: EmailLang,
  stage: EditableEmailStage,
  orderNumber: string,
  overrides?: EmailTemplateOverrides
): Required<StageOverride> {
  const base = getDefaultStageCopy(lang, stage);
  const custom = overrides?.[lang]?.[stage];
  return {
    subject: applyOrderToken(custom?.subject || base.subject, orderNumber),
    badge: applyOrderToken(custom?.badge || base.badge, orderNumber),
    headline: applyOrderToken(custom?.headline || base.headline, orderNumber),
    intro: applyOrderToken(custom?.intro || base.intro, orderNumber),
    detail: applyOrderToken(custom?.detail || base.detail, orderNumber),
    closing: applyOrderToken(custom?.closing || base.closing, orderNumber),
  };
}

function renderProgressBar(steps: [string, string, string, string, string], activeStep: number): string {
  const cells = steps
    .map((label, idx) => {
      const stepNum = idx + 1;
      const isDone = stepNum < activeStep;
      const isCurrent = stepNum === activeStep;
      const dotBg = isCurrent ? '#B8923A' : isDone ? '#1C1917' : '#E7E2D8';
      const dotInk = isCurrent || isDone ? '#FFFFFF' : '#8C8477';
      const textColor = isCurrent ? '#8F6F22' : isDone ? '#1C1917' : '#A0988A';
      const weight = isCurrent ? '700' : isDone ? '600' : '400';

      return `<td align="center" width="20%" style="padding: 0 2px; vertical-align: top;">
        <div style="display:inline-block;width:22px;height:22px;line-height:22px;border-radius:11px;background-color:${dotBg};color:${dotInk};font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;text-align:center;">
          ${isDone ? '&#10003;' : stepNum}
        </div>
        <div style="margin-top:6px;font-family:Arial,Helvetica,sans-serif;font-size:10px;letter-spacing:0.06em;text-transform:uppercase;color:${textColor};font-weight:${weight};">
          ${esc(label)}
        </div>
      </td>`;
    })
    .join('');

  return `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin: 0 0 24px; padding: 16px 10px; background-color: #FAF8F4; border: 1px solid #ECE7DC;">
    <tr>${cells}</tr>
  </table>`;
}

export function renderAtelierSignatureHtml(params: {
  lang: EmailLang;
  assetBaseUrl: string;
  signOff?: string;
}): string {
  const t = STRINGS[params.lang];
  const base = params.assetBaseUrl.replace(/\/$/, '');
  const sigUrl = `${base}/mail/signature-nathalie-falck.png?v=2`;
  const signOffText = params.signOff || t.signOff;

  return `
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin-top: 28px; padding-top: 22px; border-top: 1px solid #EAE4D8;">
      <tr>
        <td>
          <p style="margin: 0 0 10px; font-family: Georgia, 'Times New Roman', serif; font-style: italic; font-size: 15px; color: #57534E;">
            ${esc(signOffText)}
          </p>
          <img
            src="${esc(sigUrl)}"
            alt="Falck — Nathalie"
            width="124"
            style="display: block; width: 124px; max-width: 100%; height: auto; border: 0; margin: 4px 0 8px; font-family: 'Brush Script MT', Georgia, serif; font-size: 26px; color: #1C1917;"
          />
          <p style="margin: 0; font-family: Arial, Helvetica, sans-serif; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: #8F6F22;">
            ${esc(t.artistRole)}
          </p>
        </td>
      </tr>
    </table>`;
}

export function renderAtelierFooterHtml(params: { lang: EmailLang }): string {
  const t = STRINGS[params.lang];
  return `
    <tr>
      <td style="padding: 22px 34px 28px; border-top: 1px solid #E6E0D4; background-color: #FAF8F4; font-family: Arial, Helvetica, sans-serif; font-size: 12px; line-height: 1.7; color: #6B655D;">
        <p style="margin: 0 0 10px; color: #57534E;">${esc(t.replyHint)}</p>
        <p style="margin: 0; font-size: 12px; color: #1C1917;">
          <strong>${esc(t.phoneLabel)} :</strong>
          <a href="${ARTIST_PHONE_HREF}" style="color: #8F6F22; text-decoration: none; font-weight: 600;">${ARTIST_PHONE_DISPLAY}</a>
          &nbsp;&nbsp;&middot;&nbsp;&nbsp;
          <strong>${esc(t.websiteLabel)} :</strong>
          <a href="${ARTIST_WEBSITE_URL}" style="color: #8F6F22; text-decoration: underline;">${ARTIST_WEBSITE_DISPLAY}</a>
        </p>
        <p style="margin: 8px 0 0; font-size: 11px; color: #8C8477;">
          ${esc(t.studioTag)} &middot; ${ARTIST_ADDRESS}
        </p>
      </td>
    </tr>`;
}

export function wrapGalleryShell(params: {
  lang: EmailLang;
  headline: string;
  badge: string;
  bodyHtml: string;
  assetBaseUrl: string;
  activeStep?: number;
  signOff?: string;
}): string {
  const t = STRINGS[params.lang];
  const base = params.assetBaseUrl.replace(/\/$/, '');
  const badgeUrl = `${base}/mail/atelier-badge.jpg?v=2`;
  const sigUrl = `${base}/mail/signature-nathalie-falck.png?v=2`;

  return `<!doctype html>
<html lang="${params.lang}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(params.headline)}</title>
  </head>
  <body style="margin: 0; padding: 28px 14px; background-color: #F4F1EA; color: #1C1917; -webkit-font-smoothing: antialiased;">
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width: 640px; margin: 0 auto; background-color: #FFFFFF; border: 1px solid #E6E0D4;">
      <tr>
        <td style="height: 4px; background-color: #B8923A; font-size: 0; line-height: 0;">&nbsp;</td>
      </tr>
      <tr>
        <td style="padding: 28px 34px 22px; border-bottom: 1px solid #EFEAE0; background-color: #FCFBF9;">
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
            <tr>
              <td width="52" style="vertical-align: middle;">
                <a href="${ARTIST_WEBSITE_URL}" style="text-decoration: none;">
                  <img
                    src="${esc(badgeUrl)}"
                    alt="Atelier Nathalie Falck"
                    width="44"
                    height="44"
                    style="display: block; width: 44px; height: 44px; border-radius: 22px; border: 1px solid #D6C39A; object-fit: cover;"
                  />
                </a>
              </td>
              <td style="vertical-align: middle; padding-left: 10px;">
                <a href="${ARTIST_WEBSITE_URL}" style="text-decoration: none;">
                  <img
                    src="${esc(sigUrl)}"
                    alt="Falck — Nathalie"
                    width="88"
                    style="display: block; width: 88px; height: auto; border: 0; font-family: 'Brush Script MT', Georgia, serif; font-size: 24px; color: #1C1917;"
                  />
                </a>
                <p style="margin: 2px 0 0; font-family: Arial, Helvetica, sans-serif; font-size: 10px; letter-spacing: 0.18em; text-transform: uppercase; color: #8C8477;">
                  ${esc(t.studioTag)}
                </p>
              </td>
            </tr>
          </table>
          <div style="margin-top: 20px;">
            <span style="display: inline-block; padding: 4px 10px; border: 1px solid #D9C498; background-color: #FAF6EC; font-family: Arial, Helvetica, sans-serif; font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: #8F6F22;">
              ${esc(params.badge)}
            </span>
            <h1 style="margin: 12px 0 0; font-family: Georgia, 'Times New Roman', serif; font-size: 27px; line-height: 1.25; font-weight: 400; color: #1C1917;">
              ${esc(params.headline)}
            </h1>
          </div>
        </td>
      </tr>
      <tr>
        <td style="padding: 28px 34px 30px; font-family: Georgia, 'Times New Roman', serif; font-size: 15px; line-height: 1.72; color: #292524;">
          ${params.activeStep ? renderProgressBar(t.steps, params.activeStep) : ''}
          ${params.bodyHtml}
          ${renderAtelierSignatureHtml({ lang: params.lang, assetBaseUrl: base, signOff: params.signOff })}
        </td>
      </tr>
      ${renderAtelierFooterHtml({ lang: params.lang })}
    </table>
  </body>
</html>`;
}

function renderRowsHtml(rows: Array<[string, string]>): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border: 1px solid #E7E2D8; border-collapse: collapse; font-family: Arial, Helvetica, sans-serif; margin: 20px 0;">
    ${rows
      .map(
        ([label, val]) => `<tr>
          <td style="padding: 11px 15px; border-bottom: 1px solid #EFEAE0; background-color: #FAF8F4; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #78716C; width: 36%; vertical-align: top;">${esc(label)}</td>
          <td style="padding: 11px 15px; border-bottom: 1px solid #EFEAE0; font-size: 14px; color: #1C1917; vertical-align: top;">${esc(val)}</td>
        </tr>`
      )
      .join('')}
  </table>`;
}

function textSignature(lang: EmailLang, signOff?: string): string {
  const t = STRINGS[lang];
  return [
    '',
    signOff || t.signOff,
    'Nathalie Falck',
    `${t.phoneLabel} : ${ARTIST_PHONE_DISPLAY}`,
    `${t.websiteLabel} : ${ARTIST_WEBSITE_DISPLAY}`,
    ARTIST_ADDRESS,
  ].join('\n');
}

export function renderOrderCreatedEmail(params: {
  lang?: string;
  customerName: string;
  orderNumber: string;
  items: string[];
  totalCents?: number;
  paymentMethod: 'transfer' | 'paypal' | 'stripe';
  accessCode: string;
  siteUrl: string;
  assetBaseUrl?: string;
  overrides?: EmailTemplateOverrides;
}): { subject: string; html: string; text: string } {
  const lang = resolveEmailLang(params.lang);
  const t = STRINGS[lang];
  const copy = resolveStage(lang, 'created', params.orderNumber, params.overrides);
  const signOff = params.overrides?.[lang]?.signOff;
  const trackingUrl = `${params.siteUrl.replace(/\/$/, '')}/suivi`;
  const payText =
    params.paymentMethod === 'paypal' ? t.payPaypal : params.paymentMethod === 'stripe' ? t.payStripe : t.payTransfer;

  const rows: Array<[string, string]> = [
    [t.orderNumberLabel, params.orderNumber],
    [t.worksLabel, params.items.join(' · ')],
  ];
  if (params.totalCents && params.totalCents > 0) {
    rows.push([t.totalLabel, formatEurCents(params.totalCents)]);
  }
  rows.push([t.paymentLabel, payText]);

  const bodyHtml = `
    <p style="margin: 0 0 14px;">${esc(t.greeting(params.customerName))}</p>
    <p style="margin: 0 0 14px;">${esc(copy.intro)}</p>
    <p style="margin: 0 0 16px; font-family: Arial, Helvetica, sans-serif; font-size: 14px; color: #44403C;">${esc(copy.detail)}</p>
    ${renderRowsHtml(rows)}
    <div style="margin: 22px 0; padding: 20px 22px; background-color: #FAF8F4; border-left: 3px solid #B8923A;">
      <p style="margin: 0 0 6px; font-family: Arial, Helvetica, sans-serif; font-size: 11px; text-transform: uppercase; letter-spacing: 0.12em; color: #8F6F22;">
        ${esc(t.codeTitle)}
      </p>
      <p style="margin: 0; font-family: 'Courier New', Courier, monospace; font-size: 21px; letter-spacing: 0.16em; font-weight: bold; color: #1C1917;">
        ${esc(params.accessCode)}
      </p>
      <p style="margin: 10px 0 14px; font-family: Arial, Helvetica, sans-serif; font-size: 12px; line-height: 1.6; color: #57534E;">
        ${esc(t.codeHint)}
      </p>
      <a href="${esc(trackingUrl)}" style="display: inline-block; padding: 10px 18px; background-color: #4A5D70; color: #FFFFFF; font-family: Arial, Helvetica, sans-serif; font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; text-decoration: none; font-weight: 600;">
        ${esc(t.trackLink)} &rarr;
      </a>
    </div>
    <p style="margin: 0; font-family: Arial, Helvetica, sans-serif; font-size: 13px; color: #57534E;">${esc(copy.closing)}</p>
  `;

  return {
    subject: copy.subject,
    html: wrapGalleryShell({
      lang,
      headline: copy.headline,
      badge: copy.badge,
      bodyHtml,
      assetBaseUrl: params.assetBaseUrl ?? params.siteUrl,
      activeStep: 1,
      signOff,
    }),
    text: [
      t.greeting(params.customerName),
      '',
      copy.intro,
      copy.detail,
      '',
      `${t.orderNumberLabel} : ${params.orderNumber}`,
      `${t.worksLabel} : ${params.items.join(', ')}`,
      params.totalCents && params.totalCents > 0 ? `${t.totalLabel} : ${formatEurCents(params.totalCents)}` : '',
      `${t.paymentLabel} : ${payText}`,
      '',
      `${t.codeTitle} : ${params.accessCode}`,
      `${t.trackLink} : ${trackingUrl}`,
      '',
      copy.closing,
      textSignature(lang, signOff),
    ]
      .filter((l, i, arr) => l !== '' || (i > 0 && arr[i - 1] !== ''))
      .join('\n'),
  };
}

export function renderPaymentConfirmedEmail(params: {
  lang?: string;
  customerName: string;
  orderNumber: string;
  items: string[];
  totalCents: number;
  paymentMethod?: 'transfer' | 'paypal' | 'stripe';
  siteUrl: string;
  assetBaseUrl?: string;
  overrides?: EmailTemplateOverrides;
}): { subject: string; html: string; text: string } {
  const lang = resolveEmailLang(params.lang);
  const t = STRINGS[lang];
  const copy = resolveStage(lang, 'paid', params.orderNumber, params.overrides);
  const signOff = params.overrides?.[lang]?.signOff;
  const trackingUrl = `${params.siteUrl.replace(/\/$/, '')}/suivi`;
  const rows: Array<[string, string]> = [
    [t.orderNumberLabel, params.orderNumber],
    [t.worksLabel, params.items.join(' · ')],
  ];
  if (params.totalCents > 0) rows.push([t.totalLabel, formatEurCents(params.totalCents)]);
  if (params.paymentMethod) {
    const payText =
      params.paymentMethod === 'paypal' ? t.payPaypal : params.paymentMethod === 'stripe' ? t.payStripe : t.payTransfer;
    rows.push([t.paymentLabel, payText]);
  }

  const bodyHtml = `
    <p style="margin: 0 0 14px;">${esc(t.greeting(params.customerName))}</p>
    <p style="margin: 0 0 14px;">${esc(copy.intro)}</p>
    <p style="margin: 0 0 16px; font-family: Arial, Helvetica, sans-serif; font-size: 14px; color: #44403C;">${esc(copy.detail)}</p>
    ${renderRowsHtml(rows)}
    <div style="margin: 20px 0 22px;">
      <a href="${esc(trackingUrl)}" style="display: inline-block; padding: 10px 18px; background-color: #4A5D70; color: #FFFFFF; font-family: Arial, Helvetica, sans-serif; font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; text-decoration: none; font-weight: 600;">
        ${esc(t.trackLink)} &rarr;
      </a>
    </div>
    <p style="margin: 0; font-family: Arial, Helvetica, sans-serif; font-size: 13px; color: #57534E;">${esc(copy.closing)}</p>
  `;

  return {
    subject: copy.subject,
    html: wrapGalleryShell({
      lang,
      headline: copy.headline,
      badge: copy.badge,
      bodyHtml,
      assetBaseUrl: params.assetBaseUrl ?? params.siteUrl,
      activeStep: 2,
      signOff,
    }),
    text: [
      t.greeting(params.customerName),
      '',
      copy.intro,
      copy.detail,
      `${t.orderNumberLabel} : ${params.orderNumber}`,
      `${t.worksLabel} : ${params.items.join(', ')}`,
      params.totalCents > 0 ? `${t.totalLabel} : ${formatEurCents(params.totalCents)}` : '',
      `${t.trackLink} : ${trackingUrl}`,
      '',
      copy.closing,
      textSignature(lang, signOff),
    ]
      .filter(Boolean)
      .join('\n'),
  };
}

export function renderPreparingEmail(params: {
  lang?: string;
  customerName: string;
  orderNumber: string;
  items: string[];
  siteUrl: string;
  assetBaseUrl?: string;
  overrides?: EmailTemplateOverrides;
}): { subject: string; html: string; text: string } {
  const lang = resolveEmailLang(params.lang);
  const t = STRINGS[lang];
  const copy = resolveStage(lang, 'preparing', params.orderNumber, params.overrides);
  const signOff = params.overrides?.[lang]?.signOff;

  const bodyHtml = `
    <p style="margin: 0 0 14px;">${esc(t.greeting(params.customerName))}</p>
    <p style="margin: 0 0 14px;">${esc(copy.intro)}</p>
    <p style="margin: 0 0 16px; font-family: Arial, Helvetica, sans-serif; font-size: 14px; color: #44403C;">${esc(copy.detail)}</p>
    ${renderRowsHtml([
      [t.orderNumberLabel, params.orderNumber],
      [t.worksLabel, params.items.join(' · ')],
    ])}
    <p style="margin: 0; font-family: Arial, Helvetica, sans-serif; font-size: 13px; color: #57534E;">${esc(copy.closing)}</p>
  `;

  return {
    subject: copy.subject,
    html: wrapGalleryShell({
      lang,
      headline: copy.headline,
      badge: copy.badge,
      bodyHtml,
      assetBaseUrl: params.assetBaseUrl ?? params.siteUrl,
      activeStep: 3,
      signOff,
    }),
    text: [
      t.greeting(params.customerName),
      '',
      copy.intro,
      copy.detail,
      `${t.worksLabel} : ${params.items.join(', ')}`,
      '',
      copy.closing,
      textSignature(lang, signOff),
    ].join('\n'),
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
  assetBaseUrl?: string;
  overrides?: EmailTemplateOverrides;
}): { subject: string; html: string; text: string } {
  const lang = resolveEmailLang(params.lang);
  const t = STRINGS[lang];
  const copy = resolveStage(lang, 'shipped', params.orderNumber, params.overrides);
  const signOff = params.overrides?.[lang]?.signOff;

  const bodyHtml = `
    <p style="margin: 0 0 14px;">${esc(t.greeting(params.customerName))}</p>
    <p style="margin: 0 0 14px;">${esc(copy.intro)}</p>
    ${renderRowsHtml([
      [t.orderNumberLabel, params.orderNumber],
      [t.worksLabel, params.items.join(' · ')],
      [t.carrierLabel, params.carrier],
      [t.trackingNumberLabel, params.trackingNumber],
    ])}
    <div style="margin: 20px 0; padding: 16px 20px; background-color: #FAF8F4; border-left: 3px solid #B8923A; font-family: Arial, Helvetica, sans-serif; font-size: 13px; color: #44403C;">
      ${esc(copy.detail)}
    </div>
    <p style="margin: 0; font-family: Arial, Helvetica, sans-serif; font-size: 13px; color: #57534E;">${esc(copy.closing)}</p>
  `;

  return {
    subject: copy.subject,
    html: wrapGalleryShell({
      lang,
      headline: copy.headline,
      badge: copy.badge,
      bodyHtml,
      assetBaseUrl: params.assetBaseUrl ?? params.siteUrl,
      activeStep: 4,
      signOff,
    }),
    text: [
      t.greeting(params.customerName),
      '',
      copy.intro,
      `${t.worksLabel} : ${params.items.join(', ')}`,
      `${t.carrierLabel} : ${params.carrier}`,
      `${t.trackingNumberLabel} : ${params.trackingNumber}`,
      '',
      copy.detail,
      copy.closing,
      textSignature(lang, signOff),
    ].join('\n'),
  };
}

export function renderDeliveredEmail(params: {
  lang?: string;
  customerName: string;
  orderNumber: string;
  items: string[];
  siteUrl: string;
  assetBaseUrl?: string;
  overrides?: EmailTemplateOverrides;
}): { subject: string; html: string; text: string } {
  const lang = resolveEmailLang(params.lang);
  const t = STRINGS[lang];
  const copy = resolveStage(lang, 'delivered', params.orderNumber, params.overrides);
  const signOff = params.overrides?.[lang]?.signOff;

  const bodyHtml = `
    <p style="margin: 0 0 14px;">${esc(t.greeting(params.customerName))}</p>
    <p style="margin: 0 0 16px;">${esc(copy.intro)}</p>
    ${renderRowsHtml([
      [t.orderNumberLabel, params.orderNumber],
      [t.worksLabel, params.items.join(' · ')],
    ])}
    <div style="margin: 20px 0; padding: 18px 20px; background-color: #FAF8F4; border-left: 3px solid #B8923A; font-family: Arial, Helvetica, sans-serif;">
      <p style="margin: 0 0 6px; font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: #8F6F22; font-weight: 700;">
        ${esc(t.delivered.careTitle)}
      </p>
      <p style="margin: 0; font-size: 13px; line-height: 1.65; color: #44403C;">
        ${esc(copy.detail)}
      </p>
    </div>
    <p style="margin: 0; font-family: Arial, Helvetica, sans-serif; font-size: 13px; color: #57534E;">${esc(copy.closing)}</p>
  `;

  return {
    subject: copy.subject,
    html: wrapGalleryShell({
      lang,
      headline: copy.headline,
      badge: copy.badge,
      bodyHtml,
      assetBaseUrl: params.assetBaseUrl ?? params.siteUrl,
      activeStep: 5,
      signOff,
    }),
    text: [
      t.greeting(params.customerName),
      '',
      copy.intro,
      `${t.worksLabel} : ${params.items.join(', ')}`,
      '',
      `${t.delivered.careTitle} : ${copy.detail}`,
      '',
      copy.closing,
      textSignature(lang, signOff),
    ].join('\n'),
  };
}

export function renderStatusUpdateEmail(params: {
  lang?: string;
  customerName: string;
  orderNumber: string;
  items: string[];
  status: string;
  totalCents?: number;
  paymentMethod?: 'transfer' | 'paypal' | 'stripe';
  siteUrl: string;
  assetBaseUrl?: string;
  overrides?: EmailTemplateOverrides;
}): { subject: string; html: string; text: string } {
  if (params.status === 'paid') {
    return renderPaymentConfirmedEmail({
      ...params,
      totalCents: params.totalCents ?? 0,
    });
  }
  if (params.status === 'preparing') {
    return renderPreparingEmail(params);
  }
  if (params.status === 'delivered') {
    return renderDeliveredEmail(params);
  }

  const lang = resolveEmailLang(params.lang);
  const t = STRINGS[lang];
  const signOff = params.overrides?.[lang]?.signOff;
  const statusLabel = t.statuses[params.status] ?? params.status;
  const note = t.statusNotes[params.status] ?? '';
  const activeStep =
    params.status === 'awaiting_transfer' || params.status === 'pending_payment'
      ? 1
      : params.status === 'paid'
      ? 2
      : params.status === 'shipped'
      ? 4
      : params.status === 'completed'
      ? 5
      : undefined;

  const bodyHtml = `
    <p style="margin: 0 0 14px;">${esc(t.greeting(params.customerName))}</p>
    <p style="margin: 0 0 16px;">${esc(t.statusUpdate.intro(params.orderNumber))}</p>
    ${renderRowsHtml([
      [t.orderNumberLabel, params.orderNumber],
      [t.worksLabel, params.items.join(' · ')],
      [t.statusUpdate.badge, statusLabel],
    ])}
    ${note ? `<p style="margin: 0 0 14px; font-family: Arial, Helvetica, sans-serif; font-size: 14px; color: #44403C;">${esc(note)}</p>` : ''}
    <p style="margin: 0; font-family: Arial, Helvetica, sans-serif; font-size: 13px; color: #57534E;">${esc(t.statusUpdate.closing)}</p>
  `;

  return {
    subject: t.statusUpdate.subject(params.orderNumber, statusLabel),
    html: wrapGalleryShell({
      lang,
      headline: t.statusUpdate.headline,
      badge: statusLabel,
      bodyHtml,
      assetBaseUrl: params.assetBaseUrl ?? params.siteUrl,
      activeStep,
      signOff,
    }),
    text: [
      t.greeting(params.customerName),
      '',
      t.statusUpdate.intro(params.orderNumber),
      `${t.worksLabel} : ${params.items.join(', ')}`,
      statusLabel,
      note,
      '',
      t.statusUpdate.closing,
      textSignature(lang, signOff),
    ]
      .filter(Boolean)
      .join('\n'),
  };
}
