# ARCHITECTURE — Coco

> Carte du projet : comprendre sans ouvrir le code. À tenir à jour.

## Vue d'ensemble
```
GitHub repo (public)
├─ push sur main ──────────► workflow deploy   → build Vite → GitHub Pages
├─ cron ~8h30 Paris ───────► workflow generate → Claude Code (abonnement, OAuth)
│                                 ├─ choisit le thème si besoin (1er du mois)
│                                 ├─ recherche l'actu du thème (web)
│                                 ├─ écrit public/questions/AAAA-MM-JJ.json
│                                 └─ scripts/validate-questions.ts (zod + anti-doublon)
│                                      → commit + push → déploiement auto
├─ cron 7h & 8h UTC ───────► workflow notify   → scripts/notify.ts (Web Push, 9h Paris)
│                                      ← liste des téléphones : relais Cloudflare (OIDC)
├─ app (activer notifs) ───► relais Cloudflare (relay/worker.js, KV) : inscription auto
└─ manuel (appli GitHub) ──► workflow choose-theme → scripts/choose-theme.ts

Téléphone (PWA installée)
└─ lit /questions/<date>.json + /data/themes.json, garde la progression en local
```

## Arborescence
```
.claude/agents/        explorateur, relecteur, contenu
relay/                 worker.js + oidc.js : relais d’abonnements (Cloudflare Workers)
.github/workflows/     deploy.yml, generate.yml, notify.yml, choose-theme.yml
docs/                  SPEC, ARCHITECTURE, PROGRESS, DECISIONS, LESSONS, REASONING
prompts/               generate-questions.md (prompt du générateur), daily-session.md
                       (consigne de la tâche planifiée Claude Code qui génère chaque matin)
scripts/               prepare-day.ts, validate-questions.ts, choose-theme.ts, notify.ts,
                       lib/ (history.ts, day.ts, subscriptions.ts = logique pure testée ; files.ts = disque/outputs)
public/
  questions/           AAAA-MM-JJ.json (un par jour)
  data/themes.json     thème de chaque mois
  data/history/        <theme>.json (empreintes anti-répétition)
  icons/               icônes PWA
  push-sw.js           réception des notifications (importé par le service worker)
src/
  lib/core/            LOGIQUE PURE, testée : quiz.ts, road.ts, repair.ts,
                       themes.ts, streak.ts, chests.ts, dates.ts (fuseau Europe/Paris),
                       contrast.ts, archive.ts (mois passés, récap), english-test.ts, push.ts
  lib/storage/         progress.ts (localStorage + versions + migrations), backup.ts,
                       rescue.ts (récupération des copies de secours)
  lib/app/             app.svelte.ts (état global en runes : écran, progression, thème),
                       config.ts (URL du repo, heure des questions)
  lib/data/            questions.ts (fetch + validation zod côté client), fetchSchedule
  lib/schema/          question.ts (schéma zod PARTAGÉ app + scripts)
  lib/ui/
    coco/              Coco.svelte, parties SVG, accessoires, phrases.ts
    road/              Road.svelte, Coin.svelte, Chest.svelte, Decor.svelte, decors/<theme>.svelte
    quiz/              ProgressBar.svelte, QuestionCard.svelte
    common/            Button, Sheet, Bubble, Confetti, PageHeader
    onboarding/, settings/  IosInstallTip, PushCode
    viewport.ts        verrouillage du zoom (appelé dans main.ts)
    motion.ts, format.ts, notifications.ts  durées/haptique, libellés de dates, permissions
  pages/               Home, Quiz, Result, Onboarding, Settings, Archive, MonthView, Recap
                       (+ dev/DevCoco, seulement en dev via #/dev/coco)
  pwa.ts               enregistrement du SW (mode prompt, rechargement reporté pendant un quiz)
  styles/              tokens.css (couleurs par thème via data-theme, rayons, ombres,
                       durées), global.css (reset + reduced-motion)
tests/                 miroir de src/lib/core + scripts (+ tokens.test.ts) ;
                       fixtures/questions/ = fichiers d'exemple valides ; typés via
                       tsconfig.node.json (types Node)
```

## Format d'un fichier de questions (`public/questions/2026-12-15.json`)
```json
{
  "date": "2026-12-15",
  "theme": "finance",
  "sets": {
    "default": [
      {
        "id": "2026-12-15-1",
        "question": "…",
        "choices": ["…", "…", "…", "…"],
        "answer": 2,
        "explanation": "…",
        "fingerprint": "taux directeur BCE définition",
        "news": true,
        "translation": null,
        "wiki": "Taux directeur"
      }
    ]
  }
}
```
Mois Anglais : `sets` contient `beginner`, `intermediate`, `advanced` (5 chacun),
`translation` renseignée. Schéma unique : `src/lib/schema/question.ts`.

## Modèle de progression locale (localStorage `coco:progress`, validé le 2026-12-15)
```ts
{ version: 2,
  player: { name, englishLevel } | null,
  days: { "2026-12-15": { score: 4, playedAt: "<ISO>", repairedOn?: "2026-12-18" } },
  chestsSeen: ["2026-12-W1"], recapsSeen: ["2026-11"], settings: { notifications: false } }
```
Schéma zod + migrations : `storage/progress.ts`, `storage/migrations.ts` ; sauvegarde :
`storage/backup.ts` (code `COCO1.<base64url>` ou fichier JSON). Statuts des pièces et
série ne sont PAS stockés (recalculés). Données illisibles → copiées sous
`coco:progress:corrupt:<date>` avant de repartir à zéro ; version plus récente → écriture refusée.
Migration v1→v2 : ajout de `recapsSeen: []`. Jours avant la première partie = statut `off`
(ni comptés, ni réparables). Statut d'une pièce = fonction pure `coinStatus(date, today, dayRecord)` dans `core/road.ts`.

## Flux principaux
- Ouverture : `dates.today()` (Paris) → fetch questions du jour → `road.build(mois)`.
- Quiz : `quiz.ts` (état) → UI → `progress.saveDay()` → animation pièce.
- Réparation : toucher pièce fissurée → `repair.canRepair()` → quiz du jour concerné.
- Génération (chaque matin, tâche planifiée Claude Code, ou `generate.yml` à la main) : `prepare-day` → Claude écrit le JSON (`--check`) → données restaurées → `validate-questions` (+ historique) → commit → `deploy`.

## Conventions
- Fichiers : `PascalCase.svelte`, `kebab-case.ts` ; fonctions `camelCase`.
- Dates : toujours `AAAA-MM-JJ` en heure de Paris, calculées dans `core/dates.ts` seulement.
- Couleurs, durées, rayons : uniquement via `styles/tokens.css`.
- Tests : `*.test.ts` à côté de `tests/`.

## Commandes
- Installer : `npm ci`
- Dev : `npm run dev`
- Vérif types : `npm run check`
- Tests : `npx vitest run <fichier>` / tous : `npm test`
- Build : `npm run build`
- Valider des questions : `npx tsx scripts/validate-questions.ts <fichier>`

## Zones sensibles
- `lib/schema/question.ts` et `lib/storage/progress.ts` : tout changement casse les
  données existantes → plan + migration + validation de l'utilisateur.
- `.github/workflows/*` : touchent aux secrets → validation de l'utilisateur.
