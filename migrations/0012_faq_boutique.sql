-- Migration 0012: Add Boutique (Éditions & Objets / Calendrier 2027) FAQ entry
INSERT OR IGNORE INTO faq_items (id, question, answer, position, published, created_at, updated_at) VALUES (
  'faq-boutique-editions',
  'Proposez-vous des éditions ou produits dérivés (calendrier 2027, bracelets) ?',
  'Oui. La Boutique (Éditions & Objets) présente notamment le Calendrier d’art 2027 « GAÏA » (bientôt disponible, fabriqué en production à la demande) ainsi qu’une future collection d’objets et bracelets inspirés de l’atelier. Les éditions produites à la demande sont fabriquées individuellement après commande (100 % à la commande, sans droit de rétractation une fois la fabrication engagée, hors défaut avéré ; photos de présentation non contractuelles).',
  6,
  1,
  '2026-12-10T10:15:00Z',
  '2026-12-10T10:15:00Z'
);
