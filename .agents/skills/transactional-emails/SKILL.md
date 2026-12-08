---
name: transactional-emails
description: Emails automatiques via MailProvider (Sender).
---

Modèles : order_confirmed, transfer_instructions, transfer_reminder, payment_received (facture), preparing, shipped, delivered, review_request (J+14), contact_reply, reservation_expired.
Règles : interface MailProvider.send({to, template, data}), envoi via Queue avec reprises, journal emails_log, HTML responsive + texte, SPF/DKIM/DMARC, newsletter séparée avec consentement.
