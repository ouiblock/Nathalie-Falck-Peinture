---
name: bank-transfer
description: Paiement par virement bancaire avec validation manuelle par l'artiste.
---

1. POST /api/checkout/transfer : réserver 7 jours, créer la commande awaiting_transfer, générer une référence unique (NF-AAAA-NNNN).
2. Email client : IBAN/BIC lus depuis les paramètres, montant exact, référence obligatoire, date limite, instructions claires.
3. Notification artiste : "Virement en attente" avec lien vers la commande.
4. Dashboard : bouton "Marquer reçu" (saisie date et montant reçu). Si montant ≠ total → payment_mismatch + alerte.
5. Après validation : paid, œuvre sold, facture, emails, journal d'audit.
6. Relances automatiques J+3 et J+6, annulation et libération à J+7 avec email au client.
7. Tests : double validation, expiration, montant inexact, annulation après réservation.
