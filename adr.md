# Architecture Decision Record (ADR)

Journal des décisions d'architecture prises pendant le hackathon (dépendance nouvelle, stockage, pattern structurant).

Une entrée par décision, ajoutée à la fin, au format :

```
### AAAA-MM-JJ — <titre court>

- **Décision** : ce qui a été choisi
- **Contexte** : le problème à résoudre
- **Alternatives envisagées** : les autres options, et pourquoi elles sont écartées
- **Conséquences** : les compromis acceptés
```

Le fichier est un journal : on ajoute, on ne réécrit pas. Pour revenir sur une décision, une nouvelle entrée le dit explicitement.

---

## Décisions

### 2026-12-10 — Postgres en SQL brut (`pg`), auth admin par mot de passe partagé et cookie HMAC stateless

- **Décision** : utiliser le client `pg` (node-postgres) avec du SQL brut, sans ORM, pour stocker
  les événements. Pour `/admin`, un seul `ADMIN_PASSWORD` partagé (pas de comptes nominatifs) et un
  cookie de session dont la valeur est un HMAC-SHA256 déterministe du mot de passe (`crypto.createHmac`),
  vérifié en temps constant (`timingSafeEqual`) — pas de table de sessions, pas de génération
  aléatoire stockée côté serveur.
- **Contexte** : itération 2, budget de 10 minutes de codage, back-office protégé pour une seule
  trésorière (pas de rôles multiples à ce stade), frontend en export statique (pas de serveur Node
  runtime côté front, données lues en clair côté client via `fetch`).
- **Alternatives envisagées** : un ORM (Prisma/Drizzle) — écarté, trop de temps de mise en place
  pour une seule table dans le budget ; des comptes nominatifs en base avec mots de passe hashés —
  écarté, aucun besoin exprimé de distinguer les membres de l'équipe à ce stade, et ça ajoute une
  table et un flux d'inscription hors scope ; des sessions stockées (table ou Redis déjà disponible
  via Valkey) — écarté au profit du cookie stateless, plus simple à vérifier sans dépendance
  supplémentaire pour cette itération.
- **Conséquences** : changer `ADMIN_PASSWORD` déconnecte tout le monde instantanément (pas de
  révocation sélective) ; pas de distinction entre les membres de l'équipe dans les journaux ; si
  des rôles ou un historique d'audit deviennent nécessaires, il faudra migrer vers des comptes
  nominatifs et des sessions en base, ce qui est un changement structurant à documenter ici le jour
  où il est fait.
