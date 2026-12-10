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

### 2026-12-10 — Page détail partageable rendue par l'api, pas par une route Next

- **Décision** : la page détail d'un événement (pictogramme, date, lieu, description, balises Open
  Graph, lien `.ics`) est servie en HTML par l'api, sous `GET /api/v1/evenements/:id` (et
  `/api/v1/evenements/:id/ics` pour le fichier calendrier), au lieu d'une route Next
  `/evenements/[id]`.
- **Contexte** : le front est un export statique (`output: "export"`, servi par nginx, sans serveur
  Node au runtime). Les balises Open Graph doivent être présentes dans le HTML renvoyé à la
  **première requête** pour que les robots WhatsApp/Facebook/Messenger les lisent (ils n'exécutent
  pas le JavaScript client). Or les événements sont créés dynamiquement en production, après le
  build des images : une route Next statique ne peut pré-générer que les événements connus au
  moment du build, pas ceux publiés ensuite par la trésorière — ce qui aurait cassé le scénario même
  du pitch (« créer une sortie puis la coller dans WhatsApp dans la foulée »).
- **Alternatives envisagées** : pré-générer les pages via `generateStaticParams` — écarté, ne couvre
  pas les événements créés après le dernier déploiement ; ajouter un serveur Node de rendu côté
  front — écarté, hors du gabarit de déploiement du serveur (le front n'a que nginx, port 80/8080) ;
  servir des balises Open Graph génériques (non spécifiques à l'événement) depuis la page Next
  statique — écarté, l'aperçu de partage aurait été identique pour toutes les sorties, ce qui perd
  l'effet recherché par le critère d'acceptation.
- **Conséquences** : le chemin public affiché n'est pas `/evenements/[id]` comme prévu dans le plan,
  mais `/api/v1/evenements/[id]` — un chemin sous `/api/` est déjà autorisé par le routage du
  serveur et atteint bien l'api depuis l'extérieur. La page est en HTML simple (pas de React, pas
  d'interactivité), ce qui convient à un contenu en lecture seule. Si un jour cette page a besoin
  d'interactivité (bouton « Je viens ! » par ex.), il faudra soit la migrer vers un service Node
  dédié au rendu, soit regénérer les pages statiques à chaque publication.
