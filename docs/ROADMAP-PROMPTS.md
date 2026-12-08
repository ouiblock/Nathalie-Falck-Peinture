# Roadmap et prompts Antigravity (une phase = une conversation)

## Phase 0 — Socle
« Initialise un projet Astro 6 from scratch (TypeScript, Tailwind) avec @astrojs/cloudflare, Workers + static assets. Crée wrangler.jsonc (D1 DB, R2 MEDIA, KV CONFIG, Queues JOBS), src/middleware.ts (en-têtes de sécurité, rate limiting, hook JWT Access), pnpm, lint, Vitest, CI GitHub, tokens CSS. Applique AGENTS.md et les rules. Donne le plan avant de coder. »

## Phase 1 — Données
« Skill d1-migrations : schéma complet, seed de 6 œuvres fictives, types zod. »

## Phase 2 — Site public
« Skill gallery-ui : accueil et fiche œuvre selon design.md, animations sobres, SEO schema.org. »

## Phase 3 — Paiements
« Skills stripe-checkout, paypal-orders, bank-transfer : réservation atomique, webhooks vérifiés, test de concurrence, parcours virement complet. »

## Phase 4 — Admin et notifications
« Skills admin-orders, transactional-emails, artist-notifications : dashboard sécurisé, statuts, expéditions, emails, centre de notifications, Web Push. »

## Phase 5 — Agent IA
« Rule ai-agent.md : widget, endpoint, AI Gateway, 4 outils, 50 tests. »

## Phase 6 — Recette
« Audit sécurité, Lighthouse, WCAG, RGPD, test réel au montant minimal, documentation d'exploitation. »
