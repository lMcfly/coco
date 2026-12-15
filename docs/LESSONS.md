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
