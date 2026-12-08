# Paiements — synthèse
| Moyen | Confirmation | Délai de réservation | Rapprochement |
|---|---|---|---|
| Stripe (carte) | Webhook signé | 15-30 min | Automatique |
| PayPal | Capture serveur + webhook vérifié | 15-30 min | Automatique |
| Virement | Validation manuelle de l'artiste | 7 jours | Manuel, par référence unique |
Principes : réservation atomique, idempotence, vérification montant/devise, audit complet.
PCI : Stripe Checkout et PayPal redirigent vers leurs pages ; validation annuelle SAQ A par le client avec l'aide d'Artean.
Remboursement : depuis le dashboard (Stripe/PayPal API) ; virement : remboursement manuel enregistré.
