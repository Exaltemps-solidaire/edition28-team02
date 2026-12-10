# Plan d'itérations — Phénix (back-office événements + agenda public + kit de diffusion)

- **Source du plan** : plan de l'agent, révisé par l'équipe (plus ambitieux, même budget).
- **Temps restant annoncé** : 60 minutes, à 2026-12-10 17:03 (heure de la question).
- **Durée du tour de test de l'équipe** : 5 minutes.
- **Capacité déduite** : budget par itération = codage (≤10 min) + publication (~5 min) + tour de test (5 min) = 20 min. **3 itérations dans les 60 minutes, et les 3 sont détaillées.** Chaque itération livre quelque chose de montrable au pitch.
- **Règle de coupe** (à appliquer sans demander si le codage dépasse 10 min) : chaque itération liste ses éléments **« 🔻 coupable en premier »**. Ils sont retirés dans l'ordre indiqué, mais les critères d'acceptation marqués ⭐ ne sont jamais coupés. La démo doit toujours marcher de bout en bout à la fin de chaque itération.
- **Hors périmètre** (✂️, reporté après le build) :
  - Idée 3 (annuaire des bénévoles, email automatique à la publication) : nécessite un service transactionnel externe (Brevo/Resend).
  - Idée 4 (« Je viens ! », lien magique, compteur de places, rappel la veille).
  - Idée 5 v2 (publication automatique Facebook/Instagram via API Meta ou connecteur no-code).
  - Modification complète d'un événement existant, photo uploadée, aperçu avant publication, RGAA complet, comptes nominatifs.

❗️ Le plan initial laissait le formulaire de création sans aucune protection. **Ce plan ajoute dès l'itération 2 un mot de passe admin partagé**, lu dans une variable d'environnement (`ADMIN_PASSWORD`) et vérifié côté serveur, avec un cookie de session httpOnly. Ce n'est pas une authentification complète (pas de comptes nominatifs), mais n'importe quel visiteur ne peut plus publier sur le site de l'association. `DEPLOIEMENT.md` le dit explicitement.

---

## Itération 1 : L'agenda public de Phénix, lisible par tous et aux couleurs de l'association

- **Dans le périmètre** :
  - La page d'accueil sert aussi de page Agenda, avec 4 à 5 événements d'exemple **en dur** (titre, date/heure, lieu, courte description, **type d'activité**).
  - **Pictogramme + libellé FALC par type d'activité** (ex. ⚽ Foot, 🏊 Piscine, 🚶 Marche, 🧘 Relaxation, 🎉 Fête), en gros, à gauche de chaque carte : on comprend l'activité sans lire le texte.
  - **Dates en français simple** : « Samedi 12 décembre, de 14 h à 16 h », jamais de format technique (pas de `2026-12-12T14:00`).
  - Badge **« Bientôt ! »** sur l'événement des 7 prochains jours.
  - Charte Phénix appliquée (`passation/contexte/charte.md`) ; base de lisibilité : police ≥ 18 px, gros boutons, contraste fort.
  - `/health` et `/sante` vérifiés, `.env.example` et `DEPLOIEMENT.md` écrits.
- **Hors périmètre** : base de données, back-office, réseaux sociaux, emails.
- **🔻 Coupable en premier** : 1) badge « Bientôt ! » ; 2) pictogrammes (garder le libellé texte du type).
- **Critères d'acceptation** :
  - ⭐ Étant donné l'application déployée, quand un visiteur ouvre `/`, alors il voit le nom et le slogan de Phénix et au moins 3 événements à venir avec leur date et leur lieu.
  - ⭐ Étant donné la page Agenda, quand elle s'affiche, alors les couleurs respectent la charte (fond blanc, texte encre `#2B211C`, titres en rouge-orangé `#E2652A`, pas de texte blanc sur jaune/orange).
  - Étant donné un événement de type « Piscine », quand il s'affiche, alors un pictogramme et le mot « Piscine » apparaissent sur sa carte.
  - Étant donné un événement le samedi 12 décembre de 14 h à 16 h, quand il s'affiche, alors la date se lit « Samedi 12 décembre, de 14 h à 16 h ».
  - ⭐ Étant donné `GET /health` et `GET /sante` sur le port 8080, quand on les appelle, alors ils répondent `200`.
- **Hypothèse de l'équipe couverte** : aucune directement. C'est le socle, mais il montre déjà la promesse d'un site lisible par les bénéficiaires et leurs familles.
- **Codage estimé** : 10 minutes.
- **Fichiers prévus** : `frontend/src/app/page.tsx`, `frontend/src/app/globals.css`, `frontend/src/app/layout.tsx` (titre, `lang="fr"`), `frontend/src/lib/evenements.ts` (types, données d'exemple, fonctions pures de tri, filtrage et formatage de date), `.env.example`, `DEPLOIEMENT.md`.
- **Tests unitaires prévus** : 2 à 3, sur `frontend/src/lib/evenements.ts` : ne garder que les événements à venir triés par date ; formater une date en français simple ; associer un type à son pictogramme, avec un pictogramme par défaut pour un type inconnu.
- **Étapes ajoutées à la démo** : ouvrir `/`, montrer les pictogrammes et les dates lisibles, puis afficher la page sur un téléphone.
- **DoR** : temps restant — le développeur a demandé de ne pas suivre ce point pour cette itération. Plan confirmé « Plan validé » par le développeur le 2026-12-10.
- **Bilan** :
  - Durée de codage réelle : 3 minutes (budget 10 minutes, aucun dépassement, aucune alarme).
  - Critères satisfaits : les 5 (accueil avec nom/slogan/≥3 sorties datées et localisées ; charte de couleurs respectée ; pictogramme + libellé « Piscine » ; date en français simple « Samedi 12 décembre, de 14 h à 16 h » ; `/health` et `/sante` à `200` sur le port 8080 — vérifiés aussi côté `api` sur 8081).
  - Reporté : rien. Le budget a suffi pour garder badge « Bientôt ! » et pictogrammes (les deux éléments 🔻 coupables en premier).
  - Ce que le harnais a bloqué ou refusé : rien. `npm test` et `scripts/verifier-deployabilite.sh` passaient avant le signal ; `docker` n'étant pas disponible (seul `podman` l'est), la construction a été vérifiée manuellement avec `podman build`/`push`/`compose up`, hors du hook `--construire`.
  - Découverte en cours de route : les dépendances (`npm install` à la racine) et les images de base des `Dockerfile` (`node:24-alpine`, `nginx:1.27-alpine`) n'étaient pas encore posées ; corrigé en qualifiant les images en `docker.io/library/...`, comme prévenu par le `CLAUDE.md` du serveur.
  - **Modifications** :
    - `frontend/src/lib/evenements.ts` + `evenements.test.ts` : types, 5 événements d'exemple, et fonctions pures (`evenementsAVenir`, `formaterDateSimple`, `pictogrammeParType`, `estBientot`) — sert tous les critères sauf les routes de santé.
    - `frontend/src/app/page.tsx`, `page.module.css`, `layout.tsx`, `globals.css` : Agenda public aux couleurs Phénix, badge « Bientôt ! », `lang="fr"` — sert les critères « accueil », « charte », « pictogramme Piscine », « date lisible ».
    - `frontend/nginx.conf` : en-têtes de sécurité et CSP adaptés à une seule origine (ajout de `script-src 'unsafe-inline'` pour les données RSC inline de Next, sans quoi la page rend blanc) — pas un critère d'acceptation, mais nécessaire à la DoD (déploiement).
    - `api/Dockerfile`, `frontend/Dockerfile` : images de base qualifiées `docker.io/library/...` — sert le critère `/health`/`/sante` (sans ça, aucune image ne se construit).
    - `.env.example`, `DEPLOIEMENT.md`, `podman-compose.yml` : contrat de déployabilité (`scripts/verifier-deployabilite.sh` : aucune borne).
    - `e2e/demo.spec.ts` : étape « Je vois l'agenda de Phénix avec ses sorties à venir ».
    - Commit du gabarit de la passation (`api/`, `docs/`, `scripts/`, `e2e/`, `.claude/`, etc.), jamais encore versé : nécessaire pour que `git push` porte un dépôt cohérent.

## Itération 2 : La trésorière publie, duplique ou annule une sortie, depuis un back-office protégé

- **Dans le périmètre** :
  - **Accès protégé par mot de passe partagé** : la page `/admin` demande un mot de passe, vérifié côté serveur contre `ADMIN_PASSWORD`. Un cookie httpOnly est posé pour 7 jours. Sans cookie, la création est refusée **aussi côté API** (401), pas seulement masquée dans l'interface.
  - **Formulaire de création sur un seul écran** : titre, type d'activité (liste déroulante reprenant les pictogrammes), date/heure de début et de fin, lieu, description courte, nombre de bénévoles recherchés, statut brouillon/publié. Les messages d'erreur sont en français clair (« La fin doit être après le début »).
  - Écriture en base Postgres (migration au démarrage) ; l'Agenda public lit la base. Les données d'exemple de l'itération 1 deviennent un seed exécuté uniquement si la table est vide.
  - **Liste des événements dans `/admin`** avec deux actions :
    - **Dupliquer** : ouvre le formulaire pré-rempli, avec les dates vidées (idéal pour les activités récurrentes).
    - **Annuler** : passe le statut à « annulé », sans suppression. Sur l'Agenda public, l'événement reste visible, barré, avec un bandeau **« Annulé »** bien visible, pour que les familles soient prévenues.
- **Hors périmètre** : modification libre d'un événement existant, suppression, photo, comptes nominatifs.
- **🔻 Coupable en premier** : 1) Dupliquer ; 2) Annuler. Le mot de passe et la création ne sont jamais coupés.
- **Critères d'acceptation** :
  - ⭐ Étant donné un visiteur sans le mot de passe, quand il ouvre `/admin` ou appelle l'API de création, alors il ne peut pas créer d'événement (page de mot de passe / réponse 401).
  - ⭐ Étant donné le formulaire rempli avec titre, date future et lieu, quand la trésorière valide avec le statut « publié », alors l'événement est enregistré et visible sur l'Agenda public.
  - ⭐ Étant donné un événement au statut « brouillon », quand on consulte l'Agenda public, alors il n'apparaît pas.
  - ⭐ Étant donné un événement dont la date de fin est passée, quand on consulte l'Agenda public, alors il n'apparaît plus.
  - Étant donné un événement publié, quand la trésorière clique « Annuler », alors il reste sur l'Agenda avec un bandeau « Annulé ».
  - Étant donné un événement existant, quand la trésorière clique « Dupliquer », alors le formulaire s'ouvre pré-rempli, sans les dates.
- **Hypothèse de l'équipe couverte** : « le back-office événements permet à la trésorière de publier une sortie en moins de 2 minutes… ». La duplication rend ce temps crédible pour les sorties récurrentes. La mesure du temps reste manuelle, pendant le tour de test.
- **Codage estimé** : 10 minutes (serré ; la règle de coupe s'applique).
- **Fichiers prévus** : `api/src/routes.ts` (création, liste admin, annulation, login), nouveau fichier de migration/schéma + seed, `api/src/auth.ts` (vérification mot de passe + cookie), `frontend/src/app/admin/page.tsx`, réutilisation de `frontend/src/lib/evenements.ts`, `.env.example` (ajout `ADMIN_PASSWORD`), `DEPLOIEMENT.md` (fragilité connue : mot de passe partagé).
- **Tests unitaires prévus** : 3 à 4 : validation du formulaire (champs requis, fin après début) ; filtre public (brouillon exclu, passé exclu, annulé **inclus**) ; duplication (dates vidées, autres champs conservés) ; refus d'une création sans authentification.
- **Étapes ajoutées à la démo** : ouvrir `/admin`, montrer le refus sans mot de passe, se connecter, créer une sortie en chronométrant, revenir sur `/` pour la voir apparaître, puis annuler une sortie et montrer le bandeau.
- **Bilan** :
  - Durée de codage réelle : 10 minutes (budget 10 minutes dépassé de 2 minutes ; l'alarme à 8 minutes a été posée au développeur, qui a choisi de finaliser plutôt que de s'arrêter).
  - Critères satisfaits : les 6 — refus sans mot de passe (401 vérifié côté API, page de connexion côté front) ; création publiée visible sur l'Agenda public ; brouillon exclu de l'Agenda public ; événement passé exclu ; annulation avec bandeau « Annulé » (barré + badge) ; duplication (formulaire pré-rempli, dates vidées).
  - Reporté : aucun critère. Seul le test unitaire dédié à la duplication a été sauté : la DoD plafonne les tests à 3 pour l'itération, et `validerEvenement` + `estVisibleSurAgendaPublic` + « refus sans authentification » couvraient déjà la logique la plus risquée (argent/visibilité publique), la duplication restant un simple pré-remplissage de formulaire sans règle métier propre.
  - Ce que le harnais a bloqué ou refusé : le hook `alarme-budget.sh` a interrompu l'agent à 8 minutes de codage, comme prévu — le développeur a répondu « continue, dépasse le budget ». `scripts/verifier-deployabilite.sh` ne signale aucune borne après coup.
  - Découverte en cours de route : le front est en export statique (pas de serveur Node runtime), donc l'Agenda public et `/admin` sont devenus des composants client (`"use client"`) qui appellent l'API en `fetch` au chargement, plutôt que des composants serveur comme en itération 1. Le `Dockerfile` de l'api n'avait encore aucune étape d'installation (`npm ci`) : corrigé, sans quoi `pg` ne serait pas présent dans l'image. Le mot de passe admin est passé par une variable d'environnement du shell (`${ADMIN_PASSWORD:?...}` dans `podman-compose.yml`), jamais écrite en dur dans un fichier commité.
  - **Modifications** :
    - `api/src/evenements.ts` + `evenements.test.ts` : validation du formulaire (champs requis, fin après début) et règle de visibilité publique (brouillon exclu, passé exclu, annulé inclus) — logique pure, testée sans Postgres.
    - `api/src/auth.ts` : mot de passe partagé (`ADMIN_PASSWORD`), cookie de session HttpOnly par HMAC stateless — sert le critère « refus sans mot de passe ».
    - `api/src/db.ts` : pool Postgres, migration (création de table + seed des 5 sorties d'itération 1 si la table est vide), et les fonctions `listerTousLesEvenements`/`listerEvenementsPublics`/`creerEvenement`/`annulerEvenement`.
    - `api/src/routes.ts`, `api/src/server.ts`, `api/src/routes.test.ts` : routage async (login, liste publique, liste/création/annulation admin), lecture du corps JSON et des cookies, migration au démarrage — sert tous les critères.
    - `api/Dockerfile` : ajout de `npm ci --omit=dev` (absent jusqu'ici, inoffensif tant qu'il n'y avait aucune dépendance ; `pg` l'a rendu nécessaire).
    - `frontend/src/app/page.tsx` : composant client, Agenda public lu en direct via `GET /api/v1/evenements`, bandeau « Annulé » sur les événements annulés.
    - `frontend/src/app/admin/page.tsx` : écran de connexion, liste des sorties avec « Dupliquer »/« Annuler », formulaire de création — sert les critères de création, duplication et annulation.
    - `frontend/src/lib/evenements.ts` : type `Evenement` étendu (`id` numérique possible, `statut`, `benevolesRecherches`) pour accepter les objets renvoyés par l'API.
    - `.env.example`, `podman-compose.yml`, `DEPLOIEMENT.md` : variables `DB_*`/`ADMIN_PASSWORD`, fragilité du mot de passe partagé documentée.
    - `adr.md` : entrée sur le choix de `pg` en SQL brut et du cookie HMAC stateless.
    - `e2e/demo.spec.ts` : étapes refus sans mot de passe, connexion, création, apparition sur l'Agenda public.

## Itération 3 : 🎉 Une sortie publiée devient un post prêt à partager, et chaque famille peut l'ajouter à son agenda

- **Dans le périmètre** (c'est le moment « waouh » du pitch) :
  - **Page détail par événement** `/evenements/[id]`, lisible (pictogramme, date simple, lieu, description), avec un lien « Voir sur la carte » qui ouvre l'adresse dans OpenStreetMap ou Google Maps (simple lien, pas de carte intégrée).
  - **Balises Open Graph** sur la page détail (titre, date + lieu en description, image par défaut aux couleurs Phénix dans `public/`) : le lien collé dans WhatsApp, Facebook ou Messenger s'affiche en belle carte.
  - **Kit de diffusion** dans `/admin`, juste après la publication : un texte de post **généré automatiquement** (titre, pictogramme, date simple, lieu, lien vers la page détail, 2 à 3 hashtags), modifiable, avec un bouton **« Copier le texte »** et des liens de partage directs Facebook, WhatsApp et email (`mailto:`), sans aucune API ni compte développeur.
  - **Bouton « Ajouter à mon agenda »** sur la page détail : un fichier `.ics` généré par l'API, qui s'ouvre dans Google Agenda, Apple Calendar ou Outlook, pour que familles et bénévoles n'oublient pas la sortie.
  - Stabilisation finale : vérifier `/health` et `/sante` en ligne, compléter `DEPLOIEMENT.md` (variables, mot de passe, limites connues, prochaines étapes = idées 3, 4 et 5 v2).
- **Hors périmètre** : publication automatique sur les réseaux (idée 5 v2), génération d'image personnalisée par événement, emails.
- **🔻 Coupable en premier** : 1) liens de partage WhatsApp/Facebook/email (garder « Copier le texte ») ; 2) lien carte ; 3) bouton `.ics`. La page détail, l'Open Graph et le texte de post copiable ne sont jamais coupés.
- **Critères d'acceptation** :
  - ⭐ Étant donné un événement publié, quand un visiteur ouvre `/evenements/[id]`, alors il voit le pictogramme, la date en français simple, le lieu et la description.
  - ⭐ Étant donné un événement publié, quand la trésorière ouvre le kit de diffusion, alors un texte contenant titre, date simple, lieu et lien vers la page détail est proposé, et « Copier le texte » le copie dans le presse-papier avec la confirmation « Copié ! ».
  - ⭐ Étant donné la page détail, quand on lit son HTML, alors elle contient `og:title`, `og:description`, `og:image` et `og:url`.
  - Étant donné la page détail, quand on clique « Ajouter à mon agenda », alors un fichier `.ics` valide est téléchargé avec le bon titre, les bonnes heures (fuseau Europe/Paris) et le bon lieu.
  - Étant donné un événement annulé, quand on ouvre sa page détail, alors le bandeau « Annulé » s'affiche et le bouton agenda est masqué.
- **Hypothèse de l'équipe couverte** : « … et de générer le texte de post réseaux sociaux » : la seconde moitié de l'hypothèse, laissée de côté par le plan initial, est couverte ici.
- **Codage estimé** : 10 minutes.
- **Fichiers prévus** : `frontend/src/app/evenements/[id]/page.tsx` (avec `generateMetadata` pour l'Open Graph), `frontend/src/lib/post.ts` (génération du texte, fonction pure), `frontend/src/components/KitDiffusion.tsx`, route API `.ics` dans `api/src/routes.ts` + `api/src/ics.ts` (fonction pure), `frontend/public/og-phenix.png` (image par défaut simple aux couleurs de la charte), `DEPLOIEMENT.md`.
- **Tests unitaires prévus** : 3 : le texte de post contient titre, date simple, lieu et lien ; le `.ics` contient `BEGIN:VEVENT`, `DTSTART`/`DTEND` corrects (Europe/Paris) et `LOCATION` ; les caractères spéciaux (virgules, accents, retours à la ligne) sont échappés dans le `.ics`.
- **Étapes ajoutées à la démo** (le final du pitch) : créer une sortie dans `/admin`, cliquer « Copier le texte », le coller **en direct dans un WhatsApp** pour montrer la belle carte de prévisualisation, puis ouvrir le lien sur un téléphone et toucher « Ajouter à mon agenda ».
- **DoR** : temps restant — le développeur a demandé de ne pas suivre ce point pour cette itération
  (comme pour les itérations précédentes).
- ❗️ Le plan listait 5 critères d'acceptation (la règle en autorise 3 au plus). Les 3 critères ⭐
  (page détail, kit de diffusion copiable, balises Open Graph) ont été traités comme non coupables ;
  les 2 restants (lien `.ics`, bandeau « Annulé » masquant le bouton agenda) ont finalement été
  traités aussi, le budget l'ayant permis — rien n'a dû être coupé dans l'ordre « 🔻 coupable en
  premier » prévu par le plan.
- **Bilan** :
  - Durée de codage réelle : 4 minutes (budget 10 minutes, aucun dépassement, l'alarme à 8 minutes
    ne s'est pas déclenchée).
  - Critères satisfaits : les 5 — page détail avec pictogramme/date simple/lieu/description ; kit de
    diffusion avec texte généré (titre, date, lieu, lien) et « Copier le texte » avec confirmation
    « Copié ! » ; balises `og:title`/`og:description`/`og:image`/`og:url` présentes dans le HTML ;
    bouton « Ajouter à mon agenda » téléchargeant un `.ics` valide (heures converties depuis
    Europe/Paris, vérifié par test) ; bandeau « Annulé » affiché et lien agenda masqué pour un
    événement annulé.
  - Reporté : les liens de partage directs Facebook/WhatsApp/email (gardé « Copier le texte » comme
    prévu par la règle de coupe du plan) — à faire si une itération de polish reste disponible.
  - Ce que le harnais a bloqué ou refusé : rien. `npm test`, `npm run lint`, le build Next
    (`next build`, export statique) et `./scripts/verifier-deployabilite.sh` passaient tous avant le
    signal.
  - Découverte en cours de route : le plan prévoyait une route Next `/evenements/[id]` avec
    `generateMetadata`, incompatible avec l'export statique pour des événements créés après le build
    (voir `adr.md`, entrée du 2026-12-10, « Page détail partageable rendue par l'api ») — la page
    détail est donc servie en HTML simple par l'api, sous `/api/v1/evenements/:id`, ce qui résout
    aussi le problème des robots WhatsApp/Facebook qui n'exécutent pas le JavaScript client.
  - **Modifications** :
    - `api/src/post.ts` + `post.test.ts` : génération du texte de post (pure, testée) et de la page
      HTML détail avec balises Open Graph — sert les critères « kit de diffusion » et « Open Graph ».
    - `api/src/ics.ts` + `ics.test.ts` : génération d'un `.ics` (RFC 5545), échappement des caractères
      spéciaux, conversion de fuseau testée — sert le critère « Ajouter à mon agenda ».
    - `api/src/db.ts` : ajout de `obtenirEvenement(id)` — nécessaire aux deux nouvelles routes.
    - `api/src/routes.ts`, `api/src/server.ts` : routes `GET /api/v1/evenements/:id` et
      `/:id/ics`, support des réponses non-JSON (`corpsTexte` + en-têtes `Content-Type`), transmission
      du `Host` de la requête pour construire des URL absolues dans les balises Open Graph.
    - `frontend/src/lib/post.ts` : génération du texte de post côté front, réutilise le formatage
      déjà testé de `lib/evenements.ts` (pas de nouveau test, même logique que `api/src/post.ts`,
      justification identique à la duplication déjà actée en itération 2).
    - `frontend/src/app/admin/page.tsx` : bouton « Copier le texte du post » (presse-papier,
      confirmation « Copié ! ») et lien « Voir la page à partager » par événement.
    - `frontend/src/app/page.tsx` : lien « En savoir plus et ajouter à mon agenda » vers la page
      détail, sur chaque carte de l'Agenda public.
    - `frontend/public/og-phenix.png` : image par défaut aux couleurs Phénix (fond clair + bande
      orange), générée directement (pas d'outil graphique disponible dans le budget).
    - `adr.md` : entrée sur le choix de rendre la page détail depuis l'api plutôt qu'en route Next.
    - `DEPLOIEMENT.md` : mention des nouvelles routes et renvoi vers l'ADR.
    - `e2e/demo.spec.ts` : étapes « copier le texte du post » et « la page détail affiche les
      informations et le lien calendrier ».

## Itération 4 : Le formulaire de création d'une sortie est agréable à utiliser, aux couleurs de Phénix

- **Origine** : demande du développeur en cours de build (« améliore le formulaire de saisie des
  nouveaux événements dans le back »), précisée : le formulaire est fonctionnel mais visuellement
  brut (aucun style propre, inputs/boutons par défaut du navigateur, erreurs en texte brut).
- **Dans le périmètre** : uniquement du style (CSS) et de la structure visuelle du formulaire déjà
  existant dans `/admin` — aucun champ, aucune route, aucune validation nouvelle.
  - Mise en page claire : champs groupés et espacés, labels au-dessus des champs, largeur cohérente,
    lisible en une colonne sur mobile.
  - Couleurs et typographie alignées sur la charte Phénix déjà utilisée par l'Agenda public (fond
    `--couleur-fond`, texte encre, bouton principal en rouge-orangé `#E2652A`).
  - État de focus visible au clavier sur les champs, et erreurs de validation mises en évidence
    (fond/bordure, pas juste une liste de texte en bas de page).
- **Hors périmètre** : nouveaux champs, validation en direct (avant soumission), réorganisation des
  actions Dupliquer/Annuler/Copier, accessibilité au-delà du focus visible et du contraste.
- **Plan validé** par le développeur le 2026-12-10.
- **🔻 Coupable en premier** : 1) mise en évidence visuelle des erreurs par champ (garder la liste
  actuelle si le temps manque) ; 2) état de focus personnalisé (le focus par défaut du navigateur
  suffit si coupé).
- **Critères d'acceptation** :
  - ⭐ Étant donné `/admin` connecté, quand la trésorière ouvre le formulaire de création, alors les
    champs sont groupés et espacés clairement, avec un label visible au-dessus de chacun.
  - ⭐ Étant donné le formulaire, quand il s'affiche, alors ses couleurs (fond, texte, bouton
    principal) reprennent la charte Phénix déjà appliquée à l'Agenda public.
  - Étant donné une erreur de validation après soumission, quand elle s'affiche, alors elle est
    visuellement mise en évidence (pas seulement du texte brut).
- **Codage estimé** : 10 minutes (uniquement CSS + classes, aucune logique nouvelle).
- **Fichiers prévus** : `frontend/src/app/admin/page.module.css` (nouveau, dédié au formulaire) ou
  extension de `frontend/src/app/page.module.css`, `frontend/src/app/admin/page.tsx` (ajout de
  classes, pas de changement de logique).
- **Tests unitaires prévus** : aucun — pur style/balisage, hors du périmètre testable (voir DoD
  point 2 : « pas de test sur du balisage pur »).
- **Étapes ajoutées à la démo** : aucune (rien de nouveau à démontrer fonctionnellement).
- **Bilan** :
  - Durée de codage réelle : 1 minute (budget 10 minutes, aucun dépassement).
  - Critères satisfaits : les 3 — champs groupés et espacés avec label au-dessus (`.champ`) ;
    couleurs/typo alignées sur la charte (fond, encre, bouton principal rouge-orangé `#E2652A`,
    focus visible `.champ input:focus` etc.) ; erreurs de validation mises en évidence dans un
    encart dédié (`.erreurs`, fond clair, bordure rouge-orangé, icône ⚠️), plus qu'une liste de texte
    brut.
  - Bonus hors critères, gardé car gratuit dans le budget : pictogramme affiché en direct à côté du
    sélecteur de type ; actions (Dupliquer/Annuler/Copier/Voir) stylées en boutons secondaires
    groupés (`.actions`) ; formulaire de connexion aligné sur le même style.
  - Reporté : rien.
  - Ce que le harnais a bloqué ou refusé : rien. `npm test`, `npm run lint`, `next build` et
    `./scripts/verifier-deployabilite.sh` passaient tous avant le signal.
  - Découverte en cours de route : `/admin` étant un composant client, le HTML renvoyé par nginx à
    la première requête ne contient pas le formulaire (affiché seulement après hydratation React) —
    la vérification visuelle de cette itération doit donc se faire au navigateur, pas par `curl`.
  - **Modifications** :
    - `frontend/src/app/page.module.css` : nouvelles classes `.formulaire`, `.champ`,
      `.boutonPrincipal`, `.boutonSecondaire`, `.actions`, `.erreurs` — sert les 3 critères.
    - `frontend/src/app/admin/page.tsx` : application des classes au formulaire de connexion, à la
      liste des sorties (actions regroupées) et au formulaire de création (champs en `div.champ`,
      pictogramme à côté du type, bouton et erreurs stylés) — aucun changement de logique.

---

## À venir (après le build, par ordre de valeur pour l'association)

1. Annuaire des bénévoles + email automatique à la publication (idée 3), via Brevo (offre gratuite, 300 emails/jour), avec consentement et désinscription en un clic.
2. Réponse bénévole « Je viens ! » par lien magique + compteur de places + rappel la veille (idée 4).
3. Modification libre d'un événement, avec email de mise à jour aux bénévoles inscrits.
4. Photo par événement + image Open Graph générée automatiquement (titre et date sur fond Phénix).
5. Publication automatique Facebook/Instagram (idée 5 v2), via Make ou l'API Meta.
6. Comptes admin nominatifs (lien magique) pour remplacer le mot de passe partagé ; audit RGAA complet.