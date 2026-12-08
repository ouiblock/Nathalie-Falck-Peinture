---
name: stripe-checkout
description: Paiement Stripe Checkout et webhook pour une pièce unique.
---

1. POST /api/checkout/stripe : valider l'œuvre, réserver (transaction D1), créer la session Checkout (expires_at = réservation), renvoyer l'URL.
2. POST /api/webhooks/stripe : corps brut, signature, tolérance 5 min, insertion payments_events(event_id UNIQUE), mise en Queue.
3. Consumer : checkout.session.completed → commande paid, œuvre sold, emails, notification artiste. expired → libérer.
4. Vérifier montant et devise avant de marquer payé.
5. Tests : signature invalide, rejeu, paiements concurrents, expiration.
