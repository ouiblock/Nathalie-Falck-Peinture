---
name: artist-notifications
description: Notifications de l'artiste par email, dashboard et Web Push.
---

1. Table notifications + préférences par événement (voir rules/notifications.md).
2. Service notify({type, orderId, payload}) → Queue → email Sender, ligne dashboard, Web Push (VAPID, abonnement stocké en D1).
3. Dashboard : cloche avec compteur, liste filtrable, "marquer comme lu".
4. PWA : manifest, service worker, bouton "Activer les notifications".
5. Résumé quotidien à 18 h (Cron Trigger).
6. Tests : reprise après échec, désabonnement push, préférences respectées.
