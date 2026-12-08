/* ==========================================================================
   Interactive Gallery Prototype — Nathalie Falck
   Note: Titles, dimensions & prices below are clearly marked DEMO DATA
   to be replaced/validated by Nathalie Falck in Phase 1/2.
   ========================================================================== */

const ARTWORKS = [
  {
    id: 'terre-glacier',
    title: 'Souffle Boréal [Exemple]',
    format: 'rond',
    formatLabel: 'Format rond · Ø 80 cm',
    year: '2025',
    technique: 'Techniques mixtes, pâte de relief, pigments et feuille d’or sur support rond',
    priceCents: 240000,
    status: 'available',
    shipping: 'Expédition protégée depuis Strasbourg sous 5 à 7 jours ouvrés (ou retrait atelier)',
    description:
      'Pièce unique en relief sculpté. Les nuances bleu glacier et les éclats dorés captent la lumière naturelle tout au long de la journée. [Texte de démonstration — à valider par l’artiste]',
    images: [
      { src: 'assets/oeuvre-glacier.jpg', alt: 'Œuvre ronde bleu glacier et or présentée sur mur clair' },
      { src: 'assets/detail-matiere-3.jpg', alt: 'Détail macro des pigments turquoise et reflets dorés' },
      { src: 'assets/detail-matiere-1.jpg', alt: 'Détail macro du relief sculpté et de la feuille d’or' },
    ],
  },
  {
    id: 'terre-piano',
    title: 'Harmonie Dorée [Exemple]',
    format: 'rond',
    formatLabel: 'Format rond · Ø 100 cm',
    year: '2025',
    technique: 'Acrylique, matière minérale en relief, résine et feuille d’or',
    priceCents: 320000,
    status: 'available',
    shipping: 'Caisse d’art sur mesure · Livraison assurée France & Europe sous 7 à 10 jours',
    description:
      'Grand format circulaire au relief profond. La confrontation du bleu profond et de l’or patiné invite à une lecture contemplative. [Texte de démonstration — à valider par l’artiste]',
    images: [
      { src: 'assets/oeuvre-piano.jpg', alt: 'Œuvre circulaire bleu et or accrochée au-dessus d’un piano à queue' },
      { src: 'assets/detail-matiere-2.jpg', alt: 'Gros plan sur les continents dorés en relief et le halo lumineux' },
      { src: 'assets/detail-matiere-1.jpg', alt: 'Texture de la matière et craquelures minérales' },
    ],
  },
  {
    id: 'terre-escalier',
    title: 'Halo d’Azur [Exemple]',
    format: 'carre',
    formatLabel: 'Format carré · 100 × 100 cm',
    year: '2024',
    technique: 'Techniques mixtes en relief sur toile montée sur châssis bois, caisse américaine',
    priceCents: 360000,
    status: 'available',
    shipping: 'Caisse d’art sur mesure · Livraison assurée France & Europe sous 7 à 10 jours',
    description:
      'Une sphère terrestre entourée d’un halo lumineux sur fond bleu nuit profond. Encadrement caisse américaine sobre inclus. [Texte de démonstration — à valider par l’artiste]',
    images: [
      { src: 'assets/oeuvre-escalier.jpg', alt: 'Toile carrée représentant la Terre en relief bleu et or dans un espace épuré' },
      { src: 'assets/detail-matiere-2.jpg', alt: 'Détail du relief doré et de la bordure lumineuse' },
      { src: 'assets/detail-matiere-3.jpg', alt: 'Profondeur des glacis bleus et turquoise' },
    ],
  },
  {
    id: 'terre-etagere',
    title: 'Éclat Intime [Exemple]',
    format: 'carre',
    formatLabel: 'Format carré · 50 × 50 cm',
    year: '2025',
    technique: 'Techniques mixtes en relief, pigments naturels et or sur toile, cadre bois clair',
    priceCents: 135000,
    status: 'reserved',
    shipping: 'Emballage renforcé · Livraison assurée sous 5 jours ouvrés',
    description:
      'Format intime idéal pour un bureau ou un espace de lecture. Actuellement réservée le temps d’un règlement en cours. [Texte de démonstration — à valider par l’artiste]',
    images: [
      { src: 'assets/oeuvre-etagere.jpg', alt: 'Œuvre carrée encadrée en bois clair posée sur une étagère minimaliste' },
      { src: 'assets/detail-matiere-1.jpg', alt: 'Gros plan sur le relief et la patine dorée' },
    ],
  },
  {
    id: 'terre-salon',
    title: 'Origine IV [Exemple]',
    format: 'carre',
    formatLabel: 'Format carré · 100 × 100 cm',
    year: '2024',
    technique: 'Techniques mixtes, matière sculptée et dorure sur toile',
    priceCents: 340000,
    status: 'available',
    shipping: 'Caisse d’art sur mesure · Livraison assurée France & Europe sous 7 à 10 jours',
    description:
      'Équilibre entre terres ocre-or et océans turquoise. Une présence apaisante qui dialogue avec les matières naturelles. [Texte de démonstration — à valider par l’artiste]',
    images: [
      { src: 'assets/oeuvre-salon.jpg', alt: 'Toile carrée bleue et dorée présentée dans un intérieur chaleureux' },
      { src: 'assets/detail-matiere-3.jpg', alt: 'Détail des nuances océaniques et veines d’or' },
    ],
  },
  {
    id: 'terre-triptyque',
    title: 'Trilogie Planétaire [Exemple]',
    format: 'carre',
    formatLabel: 'Triptyque · 3 × (80 × 80 cm)',
    year: '2024',
    technique: 'Techniques mixtes en relief et feuille d’or sur trois toiles assorties',
    priceCents: null,
    status: 'sold',
    shipping: 'Œuvre acquise — Collection privée',
    description:
      'Ensemble de trois pièces uniques réalisées en dialogue autour de la lumière et des éléments. Pièce désormais en collection privée. [Texte de démonstration — à valider par l’artiste]',
    images: [
      { src: 'assets/oeuvre-triptyque.jpg', alt: 'Triptyque de trois toiles carrées bleues et dorées en galerie' },
      { src: 'assets/detail-matiere-2.jpg', alt: 'Détail de la matière sculptée et de la feuille d’or' },
    ],
  },
];

function formatPrice(cents) {
  if (!cents) return '';
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

function statusMeta(status) {
  switch (status) {
    case 'available':
      return { label: 'Pièce unique disponible', cls: 'badge--available' };
    case 'reserved':
      return { label: 'Réservée', cls: 'badge--reserved' };
    default:
      return { label: 'Collection privée', cls: 'badge--sold' };
  }
}

/* ==========================================================================
   Render Gallery Grid
   ========================================================================== */
const gridEl = document.getElementById('artworks-grid');
let activeFilter = 'all';

function renderGrid() {
  const filtered = ARTWORKS.filter((item) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'available') return item.status === 'available';
    if (activeFilter === 'sold') return item.status === 'sold';
    return item.format === activeFilter;
  });

  gridEl.innerHTML = filtered
    .map((art) => {
      const st = statusMeta(art.status);
      const priceHtml =
        art.status === 'sold'
          ? '<span class="art-card__price--muted">Collection privée</span>'
          : `<span class="art-card__price">${formatPrice(art.priceCents)}</span>`;

      const ctaText = art.status === 'available' ? 'Voir l’œuvre →' : 'Consulter →';

      return `
        <article class="art-card" tabindex="0" role="button" aria-label="Voir la fiche de ${art.title}" data-id="${art.id}">
          <div class="art-card__media">
            <img src="${art.images[0].src}" alt="${art.images[0].alt}" loading="lazy" width="600" height="750" />
            <span class="badge art-card__badge ${st.cls}">${st.label}</span>
          </div>
          <h3 class="art-card__title">${art.title}</h3>
          <p class="art-card__meta">${art.formatLabel} · ${art.year}</p>
          <div class="art-card__footer">
            ${priceHtml}
            <span class="art-card__cta">${ctaText}</span>
          </div>
        </article>
      `;
    })
    .join('');

  gridEl.querySelectorAll('.art-card').forEach((card) => {
    const open = () => openArtworkModal(card.dataset.id);
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });
}

document.querySelectorAll('.filter-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeFilter = btn.dataset.filter;
    document.querySelectorAll('.filter-btn').forEach((b) => {
      b.setAttribute('aria-pressed', String(b === btn));
    });
    renderGrid();
  });
});

renderGrid();

/* ==========================================================================
   Artwork Detail Modal + Interactive Loupe
   ========================================================================== */
const artworkModal = document.getElementById('artwork-modal');
const artworkContent = document.getElementById('artwork-modal-content');
let loupeEnabled = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function openArtworkModal(id) {
  const art = ARTWORKS.find((a) => a.id === id);
  if (!art) return;

  const st = statusMeta(art.status);
  const canBuy = art.status === 'available';

  const paymentHtml = canBuy
    ? `
      <div class="payment-box">
        <p class="payment-box__label">Choisir votre mode de règlement</p>
        <div class="payment-options" role="radiogroup" aria-label="Mode de règlement">
          <label class="payment-option">
            <input type="radio" name="pay-method" value="stripe" checked />
            <span>
              <span class="payment-option__title">Carte bancaire (Stripe)</span>
              <span class="payment-option__desc">Paiement sécurisé 3D-Secure · Confirmation immédiate</span>
            </span>
          </label>
          <label class="payment-option">
            <input type="radio" name="pay-method" value="paypal" />
            <span>
              <span class="payment-option__title">PayPal</span>
              <span class="payment-option__desc">Compte PayPal ou paiement en 4× selon éligibilité</span>
            </span>
          </label>
          <label class="payment-option">
            <input type="radio" name="pay-method" value="transfer" />
            <span>
              <span class="payment-option__title">Virement bancaire</span>
              <span class="payment-option__desc">Œuvre réservée 7 jours · Validation manuelle par l’artiste</span>
            </span>
          </label>
        </div>

        <button type="button" class="btn btn--primary" style="width: 100%;" id="demo-checkout-btn">
          Acquérir cette pièce unique
        </button>
        <div id="checkout-demo-note" class="form__feedback" style="margin-top: 0.75rem;"></div>

        <p class="reassurance">
          Pièce unique (stock : 1) · Certificat d’authenticité signé par Nathalie Falck ·
          Emballage sécurisé depuis Strasbourg · Aucune donnée bancaire stockée sur ce site.
        </p>
      </div>
    `
    : `
      <div class="payment-box">
        <p class="reassurance" style="margin-top: 0;">
          ${
            art.status === 'reserved'
              ? 'Cette pièce unique fait actuellement l’objet d’une réservation en cours. Vous pouvez manifester votre intérêt si elle venait à se libérer.'
              : 'Cette pièce unique appartient désormais à une collection privée. Vous pouvez contacter l’atelier pour découvrir les œuvres similaires disponibles.'
          }
        </p>
      </div>
    `;

  artworkContent.innerHTML = `
    <div class="artwork-detail">
      <div>
        <div class="loupe-stage" id="loupe-stage">
          <img id="detail-main-img" src="${art.images[0].src}" alt="${art.images[0].alt}" />
          <div class="loupe-lens" id="loupe-lens" aria-hidden="true"></div>
        </div>
        <div class="loupe-bar">
          <span>Survolez l’œuvre pour explorer la matière et les reliefs</span>
          <button type="button" class="btn--link" id="toggle-loupe" aria-pressed="${loupeEnabled}">
            Loupe : ${loupeEnabled ? 'Activée' : 'Désactivée'}
          </button>
        </div>
        <div class="thumbs" role="list">
          ${art.images
            .map(
              (img, idx) => `
            <button type="button" class="thumb ${idx === 0 ? 'is-active' : ''}" data-src="${img.src}" data-alt="${img.alt}" aria-label="Afficher la vue ${idx + 1}">
              <img src="${img.src}" alt="" />
            </button>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="detail-info">
        <span class="badge ${st.cls}">${st.label}</span>
        <h2 class="detail-info__title">${art.title}</h2>
        ${
          art.status === 'sold'
            ? '<p class="art-card__price--muted" style="margin: 0.75rem 0;">Œuvre vendue</p>'
            : `<p class="detail-info__price">${formatPrice(art.priceCents)} <span style="font-size: 0.8rem; font-weight: 400; color: var(--color-slate-muted);">TTC · Pièce unique</span></p>`
        }
        <p style="font-size: var(--text-sm); color: var(--color-slate);">${art.description}</p>

        <ul class="detail-specs">
          <li><span>Format</span><span>${art.formatLabel}</span></li>
          <li><span>Technique</span><span style="text-align: right;">${art.technique}</span></li>
          <li><span>Année</span><span>${art.year}</span></li>
          <li><span>Authenticité</span><span>Certificat signé par l’artiste</span></li>
          <li><span>Livraison</span><span style="text-align: right;">${art.shipping}</span></li>
        </ul>

        ${paymentHtml}

        <div style="margin-top: 1.25rem;">
          <button type="button" class="btn--link" id="inquire-btn">
            Me renseigner sur cette œuvre
          </button>
        </div>
      </div>
    </div>
  `;

  setupLoupe();
  setupThumbs();

  const checkoutBtn = document.getElementById('demo-checkout-btn');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      const selected = artworkContent.querySelector('input[name="pay-method"]:checked')?.value;
      const note = document.getElementById('checkout-demo-note');
      const labels = {
        stripe: 'Redirection prévue vers Stripe Checkout (Phase 3 · réservation atomique 30 min).',
        paypal: 'Création d’ordre PayPal Orders v2 côté serveur (Phase 3 · réservation atomique 30 min).',
        transfer: 'Réservation 7 jours + envoi des coordonnées IBAN et référence unique NF-2026-XXXX (Phase 3).',
      };
      note.textContent = `Aperçu design : ${labels[selected]}`;
      note.classList.add('is-visible');
    });
  }

  document.getElementById('inquire-btn').addEventListener('click', () => {
    closeModal(artworkModal);
    const msg = document.getElementById('contact-message');
    if (msg) {
      msg.value = `Bonjour Nathalie,\nJe souhaite me renseigner au sujet de l'œuvre « ${art.title} ».`;
    }
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  });

  openModal(artworkModal);
}

function setupLoupe() {
  const stage = document.getElementById('loupe-stage');
  const img = document.getElementById('detail-main-img');
  const lens = document.getElementById('loupe-lens');
  const toggleBtn = document.getElementById('toggle-loupe');
  const zoom = 2.4;

  function syncBg() {
    lens.style.backgroundImage = `url('${img.src}')`;
  }
  syncBg();

  toggleBtn.addEventListener('click', () => {
    loupeEnabled = !loupeEnabled;
    toggleBtn.setAttribute('aria-pressed', String(loupeEnabled));
    toggleBtn.textContent = `Loupe : ${loupeEnabled ? 'Activée' : 'Désactivée'}`;
    if (!loupeEnabled) stage.classList.remove('is-zooming');
  });

  stage.addEventListener('pointermove', (e) => {
    if (!loupeEnabled) return;
    const rect = stage.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const lensW = lens.offsetWidth;
    const lensH = lens.offsetHeight;

    stage.classList.add('is-zooming');
    lens.style.left = `${x - lensW / 2}px`;
    lens.style.top = `${y - lensH / 2}px`;
    lens.style.backgroundSize = `${rect.width * zoom}px ${rect.height * zoom}px`;
    lens.style.backgroundPosition = `${-(x * zoom - lensW / 2)}px ${-(y * zoom - lensH / 2)}px`;
  });

  stage.addEventListener('pointerleave', () => {
    stage.classList.remove('is-zooming');
  });
}

function setupThumbs() {
  const mainImg = document.getElementById('detail-main-img');
  const lens = document.getElementById('loupe-lens');
  artworkContent.querySelectorAll('.thumb').forEach((btn) => {
    btn.addEventListener('click', () => {
      mainImg.src = btn.dataset.src;
      mainImg.alt = btn.dataset.alt;
      lens.style.backgroundImage = `url('${btn.dataset.src}')`;
      artworkContent.querySelectorAll('.thumb').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
    });
  });
}

/* ==========================================================================
   Modal Helpers & Legal Modal
   ========================================================================== */
function openModal(modal) {
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  modal.querySelector('.modal__close')?.focus();
}

function closeModal(modal) {
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

document.querySelectorAll('.modal').forEach((modal) => {
  modal.querySelector('.modal__close')?.addEventListener('click', () => closeModal(modal));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal(modal);
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal.is-open').forEach((m) => closeModal(m));
  }
});

const legalModal = document.getElementById('legal-modal');
document.querySelectorAll('[data-open-legal]').forEach((btn) => {
  btn.addEventListener('click', () => openModal(legalModal));
});

/* ==========================================================================
   Theme Switcher — Mode Nuit & Or / Mode Galerie Jour
   ========================================================================== */
const rootEl = document.documentElement;
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const themeLabel = document.getElementById('theme-label');

function applyTheme(theme) {
  if (theme === 'night') {
    rootEl.setAttribute('data-theme', 'night');
    if (themeIcon) themeIcon.textContent = '☀';
    if (themeLabel) themeLabel.textContent = 'Galerie Jour';
  } else {
    rootEl.removeAttribute('data-theme');
    if (themeIcon) themeIcon.textContent = '☾';
    if (themeLabel) themeLabel.textContent = 'Nuit & Or';
  }
  try {
    localStorage.setItem('nf-theme', theme);
  } catch {
    // ignore storage errors
  }
}

const savedTheme = (() => {
  try {
    return localStorage.getItem('nf-theme');
  } catch {
    return null;
  }
})();
applyTheme(savedTheme || 'night');

themeToggle?.addEventListener('click', () => {
  const isNight = rootEl.getAttribute('data-theme') === 'night';
  applyTheme(isNight ? 'day' : 'night');
});

/* ==========================================================================
   Mobile Nav, Contact Form & Scroll Reveal
   ========================================================================== */
const navToggle = document.getElementById('nav-toggle');
const mainNav = document.getElementById('main-nav');
navToggle?.addEventListener('click', () => {
  const open = mainNav.classList.toggle('is-open');
  navToggle.setAttribute('aria-expanded', String(open));
});

mainNav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    mainNav.classList.remove('is-open');
    navToggle?.setAttribute('aria-expanded', 'false');
  });
});

document.getElementById('contact-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const feedback = document.getElementById('contact-feedback');
  feedback.textContent =
    'Merci pour votre message. En production, votre demande est protégée par Turnstile et transmise directement à l’atelier de Nathalie Falck.';
  feedback.classList.add('is-visible');
  e.target.reset();
});

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!prefersReduced && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
} else {
  document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
}
