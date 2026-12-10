# Déploiement

Agenda public des sorties de l'association Phénix (activités sportives, culturelles et de loisirs
adaptées, Pays d'Aix), pensé pour être lisible par les bénéficiaires, leurs familles et les
établissements.

## Services

- `frontend/` : site statique (export Next.js servi par nginx), port 80 dans le conteneur, **exposé
  au public** sur le port 8080.
- `api/` : service Node, port 8081, **exposé au public** sur le port 8081 (routes `/api/v1/...`).
  Sert `/health`, `/sante`, l'agenda public (`/api/v1/evenements`) et le back-office
  (`/api/v1/admin/...`), protégé par mot de passe partagé. Sert aussi la **page détail partageable**
  de chaque événement (`/api/v1/evenements/:id`, HTML avec balises Open Graph) et son fichier
  calendrier (`/api/v1/evenements/:id/ics`) — voir `adr.md` (2026-12-10) pour pourquoi ce n'est pas
  une route Next.

## Services externes appelés

- Postgres (`postgres.internal`, base `team02`) : seule source des événements. La table
  `evenements` se crée et se seed elle-même au démarrage de l'api (`migrer()` dans `api/src/db.ts`).
  Si Postgres est injoignable, l'api refuse de démarrer (échec explicite, pas de mode dégradé).

## Connu comme fragile ou inachevé

- **Mot de passe admin partagé** (`ADMIN_PASSWORD`) : un seul mot de passe pour toute l'équipe de
  la trésorière, pas de comptes nominatifs. Le cookie de session est un jeton HMAC déterministe
  (pas de table de sessions) : changer `ADMIN_PASSWORD` invalide toutes les sessions en cours, et
  le mot de passe ne s'affiche jamais en clair côté serveur après coup (comparaison en temps
  constant uniquement). Pas de remise à zéro par email : à documenter pour l'association.
  Doit être défini dans le shell avant `podman compose up` (`export ADMIN_PASSWORD=...`), jamais
  commité.
- La « duplication » d'une sortie est une pré-saisie côté front (pas de route dédiée) : dupliquer
  crée un nouvel événement distinct, il n'y a pas de lien entre l'original et la copie.
- Pas de pictogrammes image, seulement des emoji : à valider avec l'association pour le niveau
  d'accessibilité visé.
- La charte graphique (`passation/contexte/charte.md`) est une approximation non validée par
  l'association.

## Contacts

- Équipe : edition28-team02.
- Association : la trésorière de Phénix (point de contact côté cadrage, voir
  `passation/contexte/association.md`).
