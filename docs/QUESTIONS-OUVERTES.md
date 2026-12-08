# Questions ouvertes — Décisions client & conformité

Ce document recense les questions métier, fiscales, juridiques et éditoriales à valider avec Nathalie Falck et son expert-comptable avant la mise en production (Phase 3 à Phase 6).

## 1. Fiscalité & Droit (Artiste-Auteur, APE 90.03A)
- **Taux de TVA applicable** : Nathalie Falck dispose d’un numéro de TVA intracommunautaire (`FR90429502446`). Confirmer avec son expert-comptable l’application du taux réduit de **5,5 %** (CGI art. 278-0 bis I) pour les livraisons d’œuvres d’art originales par leur auteur en France, et le traitement des ventes UE / hors UE (export).
- **Facturation** : vérifier s’il existe des mentions particulières à ajouter sur les factures (ex. exigible à l’encaissement, pénalités de retard B2B, médiateur de la consommation pour le B2C).
- **Droit de suite** : rappeler dans les CGV si applicable lors de reventes ultérieures.
- **L’Atelier de Noé (SIREN 444 427 942)** : clarifier si le site doit uniquement le mentionner dans la démarche/biographie ou proposer des liens vers des ateliers/cours.

## 2. E-commerce & Logistique (avant Phase 3)
- **PayPal — Conformité CGU** : l’utilisation de « PayPal entre amis / proches » pour une vente commerciale est interdite par les conditions générales PayPal (risque de blocage de compte et de gel des fonds). Utiliser un compte **PayPal Professionnel** (« Biens et services ») ; la mention « entre amis » n’est pas affichée sur le site public.
- **Affichage des prix** : actuellement « Nous consulter » partout pour la démo ; confirmer les œuvres qui auront un prix affiché lors du lancement e-commerce.
- **Configurateur sur mesure** : valider avec Nathalie la liste exacte des diamètres ronds et formats carrés proposés, ainsi que les délais indicatifs de réalisation.
- **Zones et tarifs de livraison** : France métropolitaine uniquement, UE, international ? Forfait par format ou devis transporteur ? Retrait à l’atelier (19 Bd de Nancy, Strasbourg) ?
- **Délai de réservation par virement** : valider le délai par défaut (7 jours calendaires, relances J+3 et J+6).
- **Vérification MFA pour changement d’IBAN** : choisir entre ré-authentification Cloudflare Access récente (< 5 min) ou code TOTP applicatif dédié.

## 3. Éditorial, Photos & RGPD
- **Photos fournies** : confirmer pour chaque visuel de mise en scène (salon, piano, escalier, étagère, grille de 9 cercles) s’il s’agit de photographies réelles ou de montages/simulations, afin de respecter strictement la règle « aucune image générée par IA ».
- **Contenus à fournir** : titres définitifs, dimensions exactes, années, prix TTC, biographie validée, articles de presse, contenu de la page Communauté.
- **Emails & RGPD** : confirmer le consentement opt-in pour la newsletter (séparée des emails transactionnels) et la sollicitation d’avis à J+14.
- **Rôle `readonly`** : confirmer les personnes autorisées (expert-comptable, Artean Digital Studio).
