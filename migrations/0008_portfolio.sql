-- Migration 0008: Dedicated gallery portfolio tables, media fallback blob table & demo works
CREATE TABLE IF NOT EXISTS portfolio_works (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  series TEXT NOT NULL DEFAULT '',
  year TEXT NOT NULL DEFAULT '',
  technique TEXT NOT NULL DEFAULT '',
  dimensions TEXT NOT NULL DEFAULT '',
  availability TEXT NOT NULL DEFAULT 'available' CHECK (availability IN ('available', 'private', 'exhibited')),
  price_on_request INTEGER NOT NULL DEFAULT 0,
  description TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL DEFAULT 0,
  visible INTEGER NOT NULL DEFAULT 1,
  is_demo INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS portfolio_images (
  id TEXT PRIMARY KEY,
  work_id TEXT NOT NULL REFERENCES portfolio_works(id) ON DELETE CASCADE,
  src TEXT NOT NULL,
  alt TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS portfolio_media (
  id TEXT PRIMARY KEY,
  content_type TEXT NOT NULL,
  data BLOB NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_portfolio_works_pos ON portfolio_works(visible, position);
CREATE INDEX IF NOT EXISTS idx_portfolio_images_work ON portfolio_images(work_id, position);

INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES
  (
    'portfolio_intro',
    'Depuis plus de vingt-cinq ans, Nathalie Falck sculpte la Terre vue de loin : reliefs minéraux, bleus profonds et feuille d’or composent des œuvres uniques où la matière dialogue avec la lumière. [Texte de démarche à valider par l’artiste]',
    '2026-12-09T12:00:00Z'
  ),
  (
    'portfolio_cv',
    'Expositions & salons : [à compléter]
Presse : [à compléter]
Collections privées : France, Europe',
    '2026-12-09T12:00:00Z'
  );

INSERT OR IGNORE INTO portfolio_works (id, slug, title, series, year, technique, dimensions, availability, price_on_request, description, position, visible, is_demo, created_at, updated_at) VALUES
  (
    'pf-demo-1',
    'halo-atlantique-demo',
    'Halo Atlantique [Démo]',
    'Halos',
    '2025',
    'Techniques mixtes en relief, pigments minéraux et feuille d’or sur toile',
    '100 × 100 cm',
    'available',
    1,
    'Une sphère terrestre en suspension dans un bleu nuit profond, cernée d’un halo lumineux. Les reliefs sculptés à la main accrochent la lumière rasante et révèlent les nuances turquoise et or. [Texte à valider]',
    1,
    1,
    1,
    '2026-12-09T12:00:00Z',
    '2026-12-09T12:00:00Z'
  ),
  (
    'pf-demo-2',
    'harmonie-doree-demo',
    'Harmonie Dorée [Démo]',
    'Terres d’or',
    '2025',
    'Techniques mixtes en relief, pigments minéraux et feuille d’or sur toile',
    'Ø 100 cm',
    'exhibited',
    0,
    'Pièce circulaire façonnée pour dialoguer avec un espace d’écoute et d’architecture classique. L’or travaillé en épaisseur répond aux glacis d’outremer dans un équilibre silencieux. [Texte à valider]',
    2,
    1,
    1,
    '2026-12-09T12:00:00Z',
    '2026-12-09T12:00:00Z'
  ),
  (
    'pf-demo-3',
    'terre-incandescente-demo',
    'Terre Incandescente [Démo]',
    'Halos',
    '2024',
    'Techniques mixtes en relief, pigments minéraux et feuille d’or sur toile',
    '120 × 120 cm',
    'private',
    0,
    'Grand format carré où les terres cuivrées et dorées rencontrent la densité des abysses. La surface vernie reflète l’architecture environnante tout en préservant la profondeur du relief. [Texte à valider]',
    3,
    1,
    1,
    '2026-12-09T12:00:00Z',
    '2026-12-09T12:00:00Z'
  ),
  (
    'pf-demo-4',
    'ecrin-d-hiver-demo',
    'Écrin d’Hiver [Démo]',
    'Terres d’or',
    '2025',
    'Techniques mixtes en relief, pigments minéraux et feuille d’or sur toile',
    'Ø 80 cm',
    'available',
    1,
    'Format rond cerclé finement, pensé pour une pièce à vivre chaleureuse. Les continents dorés se détachent sur des courants bleu cobalt et céladon sculptés au couteau. [Texte à valider]',
    4,
    1,
    1,
    '2026-12-09T12:00:00Z',
    '2026-12-09T12:00:00Z'
  ),
  (
    'pf-demo-5',
    'souffle-glaciaire-demo',
    'Souffle Glaciaire [Démo]',
    'Océans',
    '2025',
    'Techniques mixtes en relief, pigments minéraux et feuille d’or sur toile',
    'Ø 90 cm',
    'available',
    0,
    'Une lecture polaire et aérienne du cercle, dominée par les blancs minéraux, les bleus de glace et quelques éclats d’or. L’œuvre respire avec la clarté naturelle du mur. [Texte à valider]',
    5,
    1,
    1,
    '2026-12-09T12:00:00Z',
    '2026-12-09T12:00:00Z'
  ),
  (
    'pf-demo-6',
    'lumiere-bleue-demo',
    'Lumière Bleue [Démo]',
    'Halos',
    '2024',
    'Techniques mixtes en relief, pigments minéraux et feuille d’or sur toile',
    '100 × 100 cm',
    'private',
    0,
    'Toile carrée inscrite dans un intérieur contemporain épuré, où le halo clair recentre le regard. Les textures craquelées d’or et d’émeraude vibrent selon l’heure du jour. [Texte à valider]',
    6,
    1,
    1,
    '2026-12-09T12:00:00Z',
    '2026-12-09T12:00:00Z'
  );

INSERT OR IGNORE INTO portfolio_images (id, work_id, src, alt, position, created_at) VALUES
  ('pfi-demo-1-1', 'pf-demo-1', '/demo/portfolio/halo-chevalet.jpg', 'Halo Atlantique présentée sur chevalet d’atelier', 1, '2026-12-09T12:00:00Z'),
  ('pfi-demo-1-2', 'pf-demo-1', '/demo/portfolio/detail-europe.jpg', 'Gros plan sur les reliefs dorés et émeraude', 2, '2026-12-09T12:00:00Z'),
  ('pfi-demo-1-3', 'pf-demo-1', '/demo/portfolio/macro-relief.jpg', 'Détail rapproché de la matière sculptée et dorée', 3, '2026-12-09T12:00:00Z'),

  ('pfi-demo-2-1', 'pf-demo-2', '/demo/portfolio/rond-piano.jpg', 'Harmonie Dorée présentée au-dessus d’un piano à queue', 1, '2026-12-09T12:00:00Z'),
  ('pfi-demo-2-2', 'pf-demo-2', '/demo/portfolio/macro-ocean.jpg', 'Gros plan sur les glacis turquoise et dorures', 2, '2026-12-09T12:00:00Z'),

  ('pfi-demo-3-1', 'pf-demo-3', '/demo/portfolio/carre-galerie.jpg', 'Terre Incandescente accrochée en galerie contemporaine', 1, '2026-12-09T12:00:00Z'),
  ('pfi-demo-3-2', 'pf-demo-3', '/demo/portfolio/detail-europe.jpg', 'Détail des reliefs dorés et pigments bleus', 2, '2026-12-09T12:00:00Z'),
  ('pfi-demo-3-3', 'pf-demo-3', '/demo/portfolio/macro-relief.jpg', 'Vue macro sur l’épaisseur de la pâte minérale', 3, '2026-12-09T12:00:00Z'),

  ('pfi-demo-4-1', 'pf-demo-4', '/demo/portfolio/rond-hiver.jpg', 'Écrin d’Hiver présentée dans un intérieur chaleureux', 1, '2026-12-09T12:00:00Z'),
  ('pfi-demo-4-2', 'pf-demo-4', '/demo/portfolio/macro-ocean.jpg', 'Détail des profondeurs marines et reflets dorés', 2, '2026-12-09T12:00:00Z'),

  ('pfi-demo-5-1', 'pf-demo-5', '/demo/portfolio/rond-glacier.jpg', 'Souffle Glaciaire sur mur clair épuré', 1, '2026-12-09T12:00:00Z'),
  ('pfi-demo-5-2', 'pf-demo-5', '/demo/portfolio/macro-relief.jpg', 'Détail de la matière minérale en relief', 2, '2026-12-09T12:00:00Z'),
  ('pfi-demo-5-3', 'pf-demo-5', '/demo/portfolio/macro-ocean.jpg', 'Nuances glaciaires et éclats métalliques', 3, '2026-12-09T12:00:00Z'),

  ('pfi-demo-6-1', 'pf-demo-6', '/demo/portfolio/carre-escalier.jpg', 'Lumière Bleue installée le long d’un escalier contemporain', 1, '2026-12-09T12:00:00Z'),
  ('pfi-demo-6-2', 'pf-demo-6', '/demo/portfolio/detail-europe.jpg', 'Gros plan sur les pigments émeraude et feuille d’or', 2, '2026-12-09T12:00:00Z');
