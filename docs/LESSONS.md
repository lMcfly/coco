# LESSONS — Erreurs à ne pas refaire

> Lu à chaque session. Une leçon = 1 ligne. Max ~40 lignes.
> Format : `[zone] Situation → règle`

## Connues dès le départ
- [dates] Dates calculées en UTC → décalage d'un jour la nuit. Toujours passer par `core/dates.ts` (Europe/Paris).
- [coût] Une variable `ANTHROPIC_API_KEY` présente fait payer l'API au lieu de l'abonnement → ne jamais la définir.
- [cron] Les crons GitHub peuvent partir en retard → ne jamais supposer l'heure exacte, vérifier l'heure de Paris dans le script.
- [iOS] Pas de notification si la PWA n'est pas ajoutée à l'écran d'accueil → le dire dans l'onboarding.
- [données] Changer le format de stockage sans migration efface la progression → toujours versionner + migrer.

## Apprises en cours de route
- [pwa] Une PWA reprise depuis l'arrière-plan ne cherche pas de mise à jour → `registration.update()` au retour au premier plan (`src/pwa.ts`).
- [ts] Les tests utilisent `node:*` → ils sont typés par tsconfig.node.json, pas par tsconfig.json (app sans types Node).
- [dates] `Date.UTC` lit les années 0–99 comme 1900+ → clés limitées aux années 1000–9999.
- [dates] `isParisTimeReached` ne compare que l'heure : toujours le combiner avec `todayKey`.
- 2026-12-15 — Un push fait avec `GITHUB_TOKEN` ne déclenche AUCUN workflow (pas de deploy) : lancer `gh workflow run deploy.yml` (permission `actions: write`).
- 2026-12-15 — `for … && break; sleep 5; done` finit en succès même si tout a échoué : mémoriser la réussite et tester après la boucle.
- 2026-12-15 — Inputs `workflow_dispatch` : toujours via `env:` puis `"$VAR"`, jamais `${{ inputs.x }}` dans `run:` (injection).
- 2026-12-15 — Svelte `$effect` qui ne doit réagir qu'à l'horloge : lire `app.now` puis tout le reste dans `untrack()`, sinon boucle de rechargement.
- 2026-12-15 — Le proxy de la session cloud refuse les API secrets/variables d'Actions : impossible de vérifier un secret d'ici, lancer le workflow pour le savoir.

### 2026-12-15 — Photos Wikipédia manquantes
- **Erreur** : 25 questions sur 35 « sans photo » au 1er contrôle.
- **Causes** : (1) Wikipédia limite le débit (429) : le contrôle confondait refus et article absent ; (2) les articles de personnages, films, jeux et albums n'ont souvent aucune image (affiches et logos protégés, non hébergés).
- **Règle** : contrôle lent avec nouvelles tentatives sur 429 et compteur des refus ; `wiki` = personne réelle, lieu, objet ou animal quand le sujet est une œuvre de fiction.

### 2026-12-15 — Photos hors sujet
- **Erreur** : l'image d'un article Wikipédia (ex. un film) montrait un acteur ou un lieu sans rapport visible avec la question.
- **Règle** : chaque question porte des mots-clés `photo` concrets (réponse + contexte) cherchés sur Commons ; le rapport `illustrations` liste le fichier retenu pour vérifier à l'œil.
- **Complément** : la recherche Commons exige tous les mots et renvoie souvent rien ou un homonyme (« Hawkins » → un chanteur). Fiable = nom de fichier exact `File:…`, choisi dans les candidats du rapport.

### 2026-12-17 — Recherche Commons « vide »
- **Erreur** : beaucoup de recherches renvoyaient « rien » (même « Panthera leo »).
- **Cause** : Commons répond HTTP 200 avec l'erreur `cirrussearch-too-busy-error` ; l'app la prenait pour « aucun résultat ».
- **Règle** : `isSearchBusy` + nouvelles tentatives (`searchCommons`) ; `photo` accepte plusieurs choix « A | B ».

### 2026-12-18 — iPhone installé : page plus courte que l'écran
- **Symptôme** : affichage mal calé sur iPhone 14 (app installée, barre d'état translucide) ; bande en bas.
- **Cause probable** : iOS donne à la page la hauteur de l'écran moins la barre d'état.
- **Règle** : `--app-h` = vraie hauteur d'écran (viewport.ts, iPhone installé seulement), body ancré en haut ; mesures affichées en bas des Réglages pour diagnostiquer à distance.

## 2026-12-18 — Push avec un lint en échec
- **Erreur** : `npm run lint | tail -1` affichait une ligne vide ; la chaîne `&&` a continué et le commit est parti → déploiement refusé par la CI (rien de cassé en prod).
- **Règle** : vérifier avec les codes de sortie (`set -o pipefail`, pas de `| tail` dans une chaîne `&&`), un script qui s'arrête au premier échec.
