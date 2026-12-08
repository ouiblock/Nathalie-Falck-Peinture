---
name: paypal-orders
description: PayPal Orders v2 (create/capture) avec webhooks vérifiés.
---

1. POST /api/checkout/paypal : réserver, créer l'order serveur avec en-tête PayPal-Request-Id.
2. POST /api/checkout/paypal/capture : capture serveur ; refuser tout montant différent du total.
3. POST /api/webhooks/paypal : vérifier la signature (certificat + CRC32 ou verify-webhook-signature), idempotence, même pipeline que Stripe.
4. Tests sandbox : succès, annulation, refus, rejeu, montant altéré.
