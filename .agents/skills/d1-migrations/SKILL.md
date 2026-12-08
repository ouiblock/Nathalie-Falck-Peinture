---
name: d1-migrations
description: Migrations D1 sûres.
---

1. Fichiers numérotés dans migrations/, jamais de modification d'une migration appliquée.
2. Index sur clés étrangères et colonnes filtrées (status, slug, order number, reference).
3. Local → preview → prod, export R2 avant migration sensible.
4. Mettre à jour les schémas zod.
Tables : artworks, artwork_images, reservations, orders, order_items, payments, payments_events, bank_transfers, shipments, customers, emails_log, notifications, push_subscriptions, settings, ai_conversations, admin_audit.
