# Déploiement

Agenda public des sorties de l'association Phénix (activités sportives, culturelles et de loisirs
adaptées, Pays d'Aix), pensé pour être lisible par les bénéficiaires, leurs familles et les
établissements.

## Services

- `frontend/` : site statique (export Next.js servi par nginx), port 80 dans le conteneur, **exposé
  au public** sur le port 8080.
- `api/` : service Node, port 8081, **exposé au public** sur le port 8081 (routes `/api/v1/...`).
  À cette itération, l'API ne sert que `/health` et `/sante`.

## Services externes appelés

Aucun à cette itération : les événements de l'Agenda sont des données d'exemple en dur dans
`frontend/src/lib/evenements.ts`. Rien ne casse si un service externe tombe, puisqu'aucun n'est
appelé.

## Connu comme fragile ou inachevé

- Les événements sont en dur, pas en base : toute modification nécessite un déploiement. La
  prochaine itération ajoute Postgres et un back-office protégé par mot de passe.
- Pas de pictogrammes image, seulement des emoji : à valider avec l'association pour le niveau
  d'accessibilité visé.
- La charte graphique (`passation/contexte/charte.md`) est une approximation non validée par
  l'association.

## Contacts

- Équipe : edition28-team02.
- Association : la trésorière de Phénix (point de contact côté cadrage, voir
  `passation/contexte/association.md`).
