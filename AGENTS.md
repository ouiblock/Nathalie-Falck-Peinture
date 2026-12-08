# AGENTS.md — Nathalie Falck (boutique d'œuvres uniques)

## Projet
Site galerie premium + boutique de pièces uniques + dashboard propriétaire + agent IA.
Client : Nathalie Falck, artiste peintre. Développeur : Artean Digital Studio.
Langue du site/emails : français. Code, commentaires, commits : anglais. Projet from scratch.

## Stack (ne pas changer sans demande)
- Astro 6 (TypeScript, Tailwind), adaptateur @astrojs/cloudflare v13+, Cloudflare Workers + static assets (pas Pages)
- Pages publiques prérendues ; dynamiques : /api/*, /admin/*, checkout, agent IA
- Bindings via `import { env } from "cloudflare:workers"` : D1 (DB), R2 (MEDIA), KV (CONFIG), Queues (JOBS)
- Admin : Cloudflare Access + passkeys/TOTP, JWT vérifié dans src/middleware.ts
- Paiements : Stripe Checkout, PayPal Orders v2 (fetch serveur), virement bancaire manuel
- Emails : interface MailProvider (Resend). Notifications artiste : email + dashboard + Web Push
- IA : Gemini Flash-Lite via AI Gateway, modèle dans GEMINI_MODEL

## Règles absolues
1. Une œuvre = stock 1. Jamais de double vente.
2. Paiement carte/PayPal : webhook vérifié = seule source de vérité. Virement : validation manuelle auditée.
3. Aucun secret dans le code (Workers Secrets).
4. Aucune image ni texte généré par IA dans le contenu visible.
5. Pas de dépendance ajoutée sans justification.
6. Chaque tâche : plan court, implémentation, tests, résumé.
7. Pages publiques prérendues par défaut.

## Commandes
pnpm dev | build | test | lint | db:migrate:local | db:migrate:prod | deploy

## Structure
src/pages/ (public) · src/pages/api/ · src/pages/admin/ · src/middleware.ts
src/lib/ (db, payments, mail, notify, agent, schemas) · src/components/ · src/styles/tokens.css
migrations/ · tests/ · docs/ · .agents/ · wrangler.jsonc · astro.config.mjs
