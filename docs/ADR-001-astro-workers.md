# ADR-001 — Astro SSR sur Cloudflare Workers, projet unique
Décision : un seul projet Astro avec endpoints, au lieu d'un front Astro + API Hono séparée.
Pourquoi : moins de surface à maintenir, types partagés, un seul déploiement, secrets et bindings centralisés.
Conséquences : l'adaptateur passe la sortie en `server` ; marquer explicitement les pages publiques `prerender = true`.
Alternatives écartées : Pages (support abandonné par l'adaptateur v13), Medusa (trop lourd), fork de boutique (modèle produit inadapté à la pièce unique).
Garde-fous : middleware commun pour sécurité et rate limiting ; webhooks en endpoints dédiés, traitement via Queue.
