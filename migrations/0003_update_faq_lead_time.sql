-- Migration 0003: Update FAQ with creation lead time (3 to 7 months) and 100% payment at order

UPDATE faq_items
SET
  answer = 'Choisissez la forme (ronde ou carrée) et le format dans le configurateur sur mesure. Nathalie vous répond sous 48 h pour échanger sur votre pièce, la lumière naturelle et les teintes souhaitées. Chaque œuvre demande entre 3 et 7 mois de réalisation à l’atelier, afin de respecter les temps de travail de la matière, de séchage et de finition.',
  updated_at = '2026-12-08T17:22:00Z'
WHERE id = 'faq-2';

UPDATE faq_items
SET
  answer = 'Le règlement s’effectue à 100 % à la commande, par virement bancaire (réservation 7 jours avec référence unique) ou via PayPal (références transmises lors de la confirmation). La réception du règlement est confirmée directement par l’artiste.',
  updated_at = '2026-12-08T17:22:00Z'
WHERE id = 'faq-3';
