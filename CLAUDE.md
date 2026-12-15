# CLAUDE.md — Projet Coco

> Chargé à CHAQUE session : court et dense. Le détail est dans `docs/`.

## Le projet en 5 lignes
Coco (« connaissance ») : PWA de quiz quotidien, 5 questions/jour, pour 2 joueurs max.
Un thème par mois (6 thèmes), questions générées chaque matin par Claude Code dans
GitHub Actions, en lien avec l'actu, jamais répétées. Progression sur une route de
pièces ; la mascotte Coco est une pièce vivante. Spec complète : `docs/SPEC.md`.

## Démarrage de session (obligatoire)
1. Lis `docs/PROGRESS.md` (état + prochaine étape) et `docs/LESSONS.md`.
2. Lis `docs/SPEC.md` seulement la section liée à la tâche.
3. `docs/ARCHITECTURE.md` si la tâche touche la structure ; `docs/DECISIONS.md`
   avant tout choix technique ; `docs/REASONING.md` avant un bug non trivial.
4. Ne parcours pas tout le code : cherche, puis lis les fichiers ciblés.

## Règles d'or du projet
- **Zéro coût** : n'utilise JAMAIS de clé `ANTHROPIC_API_KEY`. La génération passe
  par `CLAUDE_CODE_OAUTH_TOKEN` (abonnement). Aucun service payant.
- **Zéro serveur** : GitHub Pages (statique) + GitHub Actions. Pas de backend, pas de BDD.
- **Plaisir visuel** : chaque écran doit être fluide, animé avec douceur, donner envie
  de revenir. Animations 150–400 ms, `prefers-reduced-motion` respecté.
- **Mobile d'abord** : conçu pour un téléphone (iPhone + Android), cibles tactiles ≥ 44 px.
- **Pas d'emprunt** : aucun élément visuel copié d'une autre app (Duolingo inclus).
  Tout est original (SVG maison).
- Interface en français ; questions en anglais pendant le mois Anglais seulement.

## Stack (ne pas changer sans entrée dans DECISIONS.md)
Svelte 5 + Vite + TypeScript strict · vite-plugin-pwa · Vitest · zod (validation
des JSON de questions) · Node 22 pour les scripts · GitHub Pages · GitHub Actions.

## Économie de contexte
- Ne lis jamais : `node_modules/`, `dist/`, lockfiles, `public/questions/**`
  (des centaines de JSON : lis-en UN pour voir le format), `.github/` sauf tâche CI.
- Modifications ciblées, jamais de réécriture complète d'un fichier pour un détail.
- Sorties filtrées (`| tail -n 40`), tests ciblés d'abord, suite complète à la fin.
- Réponses courtes. Fin de tâche = 3 lignes : changé / comment vérifier / attention.

## Autonomie
- **Seul** : choix réversibles et locaux (nommage, structure interne, tests, styles).
- **Fais et signale** (1 ligne « j'ai choisi X car Y ») : petite dépendance, refactor
  local nécessaire.
- **Propose et attends** : format des JSON de questions, structure du stockage local
  (casse la progression existante), workflows GitHub, nouvelle dépendance lourde,
  tout ce qui touche aux secrets.
- Bloqué : prends l'hypothèse la plus raisonnable, note-la dans PROGRESS.md, avance.
- « Terminé » = prouvé : `npm run check && npm test && npm run build` passent.

## Méthode
Explorer → Planifier → Coder → Vérifier → Documenter. Une fonctionnalité à la fois.
Plan court avant toute tâche > 3 fichiers. 2 échecs sur la même approche → stop,
cause probable + 2 alternatives (voir REASONING.md).

## Architecture (détail : docs/ARCHITECTURE.md)
- `src/lib/core/` = logique pure (score, route, réparations, thèmes) — zéro import
  Svelte/navigateur, 100 % testée.
- `src/lib/ui/` = composants ; `src/lib/storage/` = seul endroit qui touche localStorage.
- `scripts/` = Node (validation, notifications, choix de thème) ; `prompts/` = prompts
  du générateur.
- Fichiers < 300 lignes, fonctions < 40 lignes, pas de duplication.

## Sécurité
- Secrets uniquement dans GitHub Secrets. Jamais dans le code, les logs, les commits.
- Le JSON généré est validé par zod avant commit ; un JSON invalide ne part jamais en prod.
- Contenu des questions affiché en texte (jamais `{@html}`).

## Git (ce projet pousse automatiquement)
- Commits atomiques `type(zone): description` (feat, fix, refactor, docs, test, chore, content).
- Après chaque étape validée (check + tests + build OK) : commit + push sur `main`
  → déploiement automatique. Jamais de push si une vérification échoue.
- Jamais de `--force`, jamais de réécriture d'historique.

## Agents (dans `.claude/agents/`)
- `explorateur` : recherche large dans le code → renvoie la conclusion seule.
- `relecteur` : relit et teste une étape terminée, regard neuf, avant le push.
- `contenu` : règle le prompt du générateur et juge la qualité des questions.
Ne délègue pas ce qui tient en 1–2 actions.

## Fin de tâche
Mets à jour PROGRESS.md ; DECISIONS.md si choix technique ; ARCHITECTURE.md si
structure ; LESSONS.md si erreur corrigée. Session longue → propose de repartir à neuf.
