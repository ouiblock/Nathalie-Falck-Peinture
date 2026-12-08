# Rule — Notifications de l'artiste
Événements : commande créée, virement en attente, paiement reçu (carte/PayPal), virement à valider, paiement échoué/expiré,
réservation expirant bientôt, nouvelle demande de contact, transfert de l'agent IA vers l'humain, erreur webhook, œuvre vendue.
Canaux :
1. Email immédiat (Sender) à l'adresse de Nathalie.
2. Centre de notifications dans le dashboard (non lues, filtres).
3. Web Push (PWA installée sur son téléphone), opt-in.
4. Résumé quotidien optionnel à 18 h.
Règles :
- Tout passe par la Queue, avec reprises et table notifications(id, type, channel, status, read_at, payload).
- Préférences par type d'événement dans Paramètres.
- Contenu minimal (pas de données sensibles dans le push), lien direct vers la commande.
- Alerte prioritaire si un webhook échoue plus de 3 fois.
