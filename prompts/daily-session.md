# Session quotidienne Coco (tâche planifiée Claude Code)

> Lu chaque matin par une session Claude Code cloud lancée par une tâche planifiée.
> Remplace le workflow `generate` (qui demande le secret CLAUDE_CODE_OAUTH_TOKEN).
> Zéro coût : abonnement Claude. N'utilise JAMAIS de clé ANTHROPIC_API_KEY.

## Étapes (dans le dossier du repo lMcfly/coco, branche main)
0. Accès en écriture : le dépôt doit être attaché avec l'outil `add_repo` (owner `lMcfly`,
   repo `coco`, access `push`), PAS seulement cloné. Vérifie avec
   `git push --dry-run origin main` (doit dire « Everything up-to-date ») ; sinon appelle
   `add_repo`, suis ses consignes de clonage, et revérifie. Toujours refusé : arrête-toi et
   dis-le (rien n'est publiable).
1. `git checkout main && git pull --ff-only origin main` puis `npm ci`.
2. `npx tsx scripts/prepare-day.ts` → lis la sortie (date, day, theme, theme_name,
   difficulty, history_file, exists).
   - `exists=true` : les questions du jour existent déjà (stock). Si `git status` montre
     `public/data/themes.json` modifié, annule-le (`git checkout -- public/data/themes.json`).
     **Arrête-toi là** : réponds « Rien à faire, questions déjà prêtes pour <date> ».
3. Lis `prompts/generate-questions.md`. Remplace mentalement {{DATE}}, {{DAY}}, {{THEME}},
   {{THEME_NAME}}, {{DIFFICULTY}}, {{HISTORY_FILE}} par les valeurs de l'étape 2, et suis-le
   à la lettre (recherche web d'actu, écriture de `public/questions/<date>.json`,
   validation `--check`, 3 essais max).
4. Protège les données : `git checkout -- public/data/history 2>/dev/null; git clean -fdq public/data/history`
   (seul le fichier de questions vient de toi ; `themes.json` garde le tirage de l'étape 2).
5. `npx tsx scripts/validate-questions.ts public/questions/<date>.json` (met à jour l'historique).
   S'il échoue : corrige le fichier de questions et recommence à l'étape 4.
6. `git add public/questions/<date>.json public/data/themes.json public/data/history`
   — rien d'autre. Commit `content(questions): <date>` puis `git push origin main`
   (jusqu'à 4 essais, avec `git pull --rebase origin main` entre deux). Pas de --force.
7. Vérifie que le workflow `deploy` de ce commit réussit :
   `gh run list -R lMcfly/coco -L 3`.
8. Photos : le workflow `illustrations` tourne après ton push. Attends-le, puis lis son rapport :
   `gh run view <id> -R lMcfly/coco --log | grep -E "Illustrations :|\| 20|- 20"`
   (id via `gh run list -R lMcfly/coco -w illustrations.yml -L 1`). Pour chaque question
   sans photo OU dont l'« image retenue » (nom du fichier) ne montre pas la réponse, corrige
   SEULEMENT son `photo` : de préférence le nom exact d'un bon fichier listé dans « Candidats
   Commons » (`"photo": "File:Nom_du_fichier.jpg"`), sinon des mots-clés plus courts (1–2 mots
   anglais) ; au besoin `wiki` (article avec photo libre). Puis commit
   `content(questions): photos <date>` et push. Si une image retenue par mots-clés est bonne,
   fixe-la aussi en `File:…` (la recherche Commons varie d'un jour à l'autre).
   Tout est automatique : ne pose aucune question à l'utilisateur, ne lui laisse aucune tâche ;
   s'il n'existe aucune bonne photo, garde la moins mauvaise en lien avec la réponse.
   Au plus 2 passes (attends le rapport du 1er correctif avant la 2e), puis arrête.
   Réponds en 2 lignes : date, thème, déploiement OK ou non, photos X/5.

## Interdits
Modifier un autre fichier du repo, créer une branche, ouvrir une PR, toucher aux secrets
ou aux workflows. En cas de blocage : ne publie rien et explique pourquoi en 3 lignes.
