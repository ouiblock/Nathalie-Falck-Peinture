# ADR-002 — Point d’entrée Worker, Rate Limiting natif & Resend

## Contexte
1. L’adaptateur `@astrojs/cloudflare` v13+ génère par défaut un Worker exposant uniquement `fetch`. Or le projet requiert des consommateurs `queue` (webhooks, emails, notifications) et `scheduled` (Cron Triggers pour relances J+3/J+6, expirations J+7 et résumé 18 h).
2. Le rate limiting sur `/api/contact`, `/api/checkout` et `/api/agent` ne doit pas reposer sur KV (cohérence éventuelle trop lente).
3. Le prestataire d’envoi d’emails transactionnels choisi par le client est **Resend** (`https://api.resend.com/emails`).

## Décisions
1. **Point d’entrée Worker personnalisé (`src/worker.ts`)** : importe `handle` depuis `@astrojs/cloudflare/handler` pour `fetch`, et exporte `queue()` et `scheduled()` dans le même Worker. Référencé via `"main": "src/worker.ts"` dans `wrangler.jsonc`.
2. **Rate Limiting natif Cloudflare (`RATE_LIMITER`)** : utilisation du binding `ratelimits` de Workers (20 req/60 s par IP et par scope), sans dépendance externe. Fallback transparent si le binding est absent en test unitaire.
3. **Resend via `fetch` (`ResendMailProvider`)** : implémentation de l’interface `MailProvider` avec un appel `fetch` direct vers l’API REST Resend, sans SDK tiers lourd, avec journalisation dans `emails_log`.

## Conséquences
- Aucun SDK email ni package de rate limiting ajouté (`zod` reste la seule dépendance applicative hors fonts et Astro/Tailwind).
- Les tâches Cron tournent toutes les heures (`0 * * * *`) pour gérer correctement l’heure locale `Europe/Paris` (été/hiver) lors du résumé de 18 h.
