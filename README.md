# Nathalie Falck — Galerie, Boutique & Atelier

Site officiel, boutique d’œuvres uniques (stock = 1) et dashboard propriétaire pour **Nathalie Falck** (artiste peintre à Strasbourg), conçu par **Artean Digital Studio** (SAS BASK'IN BIARRITZ).

## Stack

- **Astro 6** (TypeScript strict, Tailwind CSS v4) + `@astrojs/cloudflare` v13+
- **Cloudflare Workers** + static assets (pas Cloudflare Pages)
- Bindings : **D1** (`DB`), **R2** (`MEDIA`), **KV** (`CONFIG`), **Queues** (`JOBS`), **Rate Limiting** (`RATE_LIMITER`), **Cron Triggers**
- **Admin** : `/admin/*` et `/api/admin/*` protégés par **Cloudflare Access** (JWT vérifié dans `src/middleware.ts`, rôles `owner` / `readonly`)
- **Emails** : `MailProvider` via **Resend** (`https://api.resend.com/emails`)
- **Tests & Qualité** : Vitest, ESLint, Prettier, `astro check`, GitHub Actions

## Développement local

```bash
pnpm install
cp .dev.vars.example .dev.vars
# Vérifier que DEV_ADMIN_BYPASS=1 est présent dans .dev.vars pour le dev local uniquement
pnpm db:migrate:local
npx wrangler d1 execute DB --local --file migrations/seed.sql
pnpm dev
```

- Galerie publique : `http://localhost:4321/`
- Dashboard atelier : `http://localhost:4321/admin`

## Provisionnement Cloudflare (production / preview)

```bash
npx wrangler login
npx wrangler d1 create nf-db-prod
npx wrangler d1 create nf-db-preview
npx wrangler r2 bucket create nf-media-prod
npx wrangler r2 bucket create nf-media-preview
npx wrangler kv namespace create CONFIG
npx wrangler queues create nf-jobs
npx wrangler queues create nf-jobs-dlq
```

Renseigner les IDs retournés dans `wrangler.jsonc` (à la place des valeurs `REPLACE_ME_*`), puis pousser les secrets :

```bash
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put ARTIST_EMAIL
npx wrangler secret put CF_ACCESS_TEAM_DOMAIN
npx wrangler secret put CF_ACCESS_AUD
```

Appliquer les migrations en production :

```bash
pnpm db:migrate:prod
```

## Déploiement depuis GitHub (Cloudflare Workers Builds)

Dans le tableau de bord Cloudflare Workers :
- **Root directory** : `/`
- **Build command** : `pnpm build`
- **Deploy command** : `npx wrangler deploy` (ou `npx wrangler deploy --env production`)

## Commandes utiles

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm preview
```
