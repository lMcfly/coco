# PROGRESS — Coco

## Objectif actuel
Construire la v1 de Coco en suivant le plan ci-dessous, étape par étape.

## Prochaine étape
- [ ] Étape 4.5 — Vérifier la 1re vraie génération par la tâche planifiée « Coco — questions du jour » (22/12, le stock couvre 15→21) ; v1 terminée côté code

## Plan de développement
Chaque étape se termine par : check + tests + build OK → commit + push → PROGRESS à jour.
Une étape = idéalement une session.

### Phase 0 — Fondations
- [x] 0.1 Projet Svelte 5 + Vite + TS strict, Vitest, ESLint/Prettier, scripts npm
- [x] 0.2 Workflow `deploy.yml` : build + publication GitHub Pages à chaque push sur main
- [x] 0.3 PWA : manifest (nom « Coco », icônes pièce), service worker, installable
- [x] 0.4 `styles/tokens.css` : palette de base + palettes des 6 thèmes, typo, rayons, durées

### Phase 1 — Cœur logique (100 % testé)
- [x] 1.1 `core/dates.ts` (fuseau Paris, jours du mois)
- [x] 1.2 `schema/question.ts` (zod) + fichiers d'exemple dans `public/questions/`
- [x] 1.3 `core/quiz.ts` (déroulé, score)
- [x] 1.4 `core/road.ts` + `core/repair.ts` (statuts des pièces, règle des 7 jours)
- [x] 1.5 `core/streak.ts`, coffres hebdomadaires
- [x] 1.6 `core/themes.ts` (règle « pas deux mois d'affilée », tirage au sort)
- [x] 1.7 `storage/progress.ts` (versionné) + `backup.ts` (export/import)

### Phase 2 — Coco
- [x] 2.1 Coco SVG (pièce d'or) découpé en parties, 6 émotions
- [x] 2.2 Animations (respiration au repos, saut, tristesse, clignement des yeux)
- [x] 2.3 Les 6 accessoires de thème + `phrases.ts`
- [x] 2.4 Page de démo interne `/dev/coco` pour tout visualiser (retirée en prod)

### Phase 3 — Écrans
- [x] 3.1 Route : pièces en zigzag, états, défilement fluide, Coco sur la pièce du jour
- [x] 3.2 Décors de route des 6 thèmes (parallaxe douce)
- [x] 3.3 Quiz : question, réponse, feedback, explication, bouton Traduire (anglais)
- [x] 3.4 Résultat : score, animation de la pièce, coffre
- [x] 3.5 Réparation d'une pièce fissurée
- [x] 3.6 Onboarding (prénom, test d'anglais, notifications + tuto iPhone)
- [x] 3.7 Réglages, sauvegarde, « Mes routes » (archives), récap de fin de mois
- [x] 3.8 Rappel « choisis le thème du mois prochain » (à partir du 25)

### Phase 4 — Génération quotidienne
- [x] 4.1 `prompts/generate-questions.md` finalisé (agent `contenu`)
- [x] 4.2 `scripts/validate-questions.ts` (zod + anti-doublon + mise à jour history)
- [x] 4.3 `generate.yml` : Claude Code Action avec `CLAUDE_CODE_OAUTH_TOKEN`, recherche
       web autorisée, écriture du JSON, validation, commit + push. Retente 1 fois si invalide.
- [x] 4.4 `choose-theme.yml` + `scripts/choose-theme.ts`
- [ ] 4.5 Test réel : lancer generate à la main, vérifier 3 jours de questions

### Phase 5 — Notifications
- [x] 5.1 Génération des clés VAPID (guide pour l'utilisateur), abonnement dans l'app,
       code à copier vers le secret `PUSH_SUBSCRIPTIONS`
- [x] 5.2 `scripts/notify.ts` + `notify.yml` (9h Paris, 10 textes variés)
- [ ] 5.3 Test sur iPhone et Android

### Phase 6 — Finition
- [x] 6.1 Passe « plaisir » : micro-animations, transitions entre écrans, retours tactiles
- [x] 6.2 Accessibilité (contrastes, tailles, reduced-motion) et performance (Lighthouse)
- [x] 6.3 Relecture complète par l'agent `relecteur`

## En cours
-

## Fait
- 2026-12-18 — Boutons du bas toujours au moins 50 px au-dessus du bord (au-dessus de la ligne de balayage iPhone), même si iOS annonce une zone sûre nulle.
- 2026-12-18 — Boutons replacés : retour en haut à gauche, action principale seule en bas en pleine largeur, onglets des Réglages en haut, barre de l'accueil alignée.
- 2026-12-18 — Easter egg plus creepy avec thème arcade original ; « Suivant » et barres décollés de la barre de geste ; réponses du quiz/survie calées en bas ; fond du quiz sans colline.
- 2026-12-18 — Fond épuré (sans collines), barres du bas décollées du bord de l'écran, easter egg : 15 touches sur Coco.
- 2026-12-18 — Ergonomie au pouce : menu en bas à gauche, survie accessible depuis l'accueil, barre d'actions en bas sur toutes les pages (retour + action), onglets des Réglages en bas, interface sans flou.
- 2026-12-18 — Mode survie (ex-Révision) : une vie, questions sans fin tirées des anciens quiz, une partie par jour, record + succès « Survivant ». Raccourci d'icône « Survie ».
- 2026-12-18 — Carnet retiré (retour utilisateur) : les questions ratées s'affichent en fiches dans Révision.
- 2026-12-18 — Menu redessiné (en-tête + liste avec infos), route qui ne saute plus au retour, glisser depuis le bord gauche pour revenir, écrans plus compacts (succès 3 colonnes, carnet repliable, Réglages en onglets).
- 2026-12-18 — Audit Lighthouse (perf 99, a11y 92 = seul le zoom bloqué volontaire, bonnes pratiques 100, SEO 100) + axe sur tous les écrans : feuilles nommées et focus piégé/restauré, chiffres des pièces lus une fois, contraste « à revoir », zones défilantes au clavier, repère <main> sur la route. Série en danger le soir (19 h), bilan de la semaine le lundi.
- 2026-12-18 — Feuilles du bas à fermer d'un geste, Coco qui voyage entre les écrans, « Installer Coco » sur Android, messages réseau coupé / revenu.
- 2026-12-18 — Transitions fluides entre écrans (View Transitions, Safari 18+/Chrome) et notifications empilées (succès, copie, partage, classement, sauvegarde).
- 2026-12-18 — Classement « Cette semaine / Mois » + champion du mois 👑 (succès), pièces rares scintillantes pour les sans-faute, 5 ambiances de couleur à débloquer avec les succès (Réglages), animation « Tu passes devant Max ! » au résultat ; d'après web.dev : raccourcis d'icône, captures d'installation, squelette de chargement. Idées web.dev restantes : View Transitions entre écrans (Safari 18), @starting-style pour les feuilles, toasts empilés.
- 2026-12-18 — Joker 50/50 (gagné avec les coffres, progression v4), compte à rebours « À demain ! · ⏳ 12 h 05 », Coco réagit quand on le touche sur la route, écran **Classement** (cartes de score dans les messages de défi, collées par l'ami).
- 0.1 : Svelte 5.61 + Vite 8 + TS 6 strict, Vitest 5, ESLint 10 + Prettier ; scripts `dev`, `build`, `check`, `test`, `lint`, `format`.
- 0.2 : `.github/workflows/deploy.yml` (check + lint + test + build → Pages, base via `configure-pages`). Site : https://lmcfly.github.io/coco/
- 0.3 : PWA (vite-plugin-pwa, autoUpdate) ; icône Coco SVG maison → PNG via `npm run icons` ; JSON questions/données en NetworkFirst. Vérifié : installable, SW actif, 0 erreur (Chromium).
- 0.4 : `src/styles/tokens.css` (base + 6 thèmes via `data-theme` sur <html>, Pop = seul thème sombre), `core/contrast.ts` ; `tests/tokens.test.ts` vérifie contrastes ≥ 4.5 (texte) / ≥ 3 (accent), durées 150–400 ms, cible 44 px. Aperçu : `docs/palettes.png`.
- 1.1 : `core/dates.ts` (todayKey Paris, isParisTimeReached, addDays, daysBetween, datesOfMonth, addMonths, validation des clés). `npm test` impose 100 % de couverture sur `src/lib/core/`. Relu par `relecteur` (OK, points mineurs corrigés).
- 1.2 : `schema/question.ts` (zod 4, format ARCHITECTURE validé par l'utilisateur) : 5 questions × 4 choix distincts, ids préfixés par la date, empreintes ≤ 8 mots et uniques, traductions seulement en Anglais (3 séries). `questionsFor(file, niveau)`. Exemples dans `tests/fixtures/questions/` ; un test valide tout `public/questions/`.
- 1.3 : `core/quiz.ts` machine à états immuable (question → feedback → finished), une réponse par question, taps répétés ignorés, `quizResult` (score/5, gagné si ≥ 3).
- 1.4 : `core/repair.ts` (canRepair, repairDaysLeft, applyRepair) + `core/road.ts` (coinStatus locked/today/won/failed/missed/lost, buildRoad, monthScore). Statut toujours calculé, jamais stocké.
- 1.5 : `core/streak.ts` (série en cours / meilleure ; réparation ne compte pas ; vivante tant que le jour n'est pas raté) + `core/chests.ts` (coffres après les jours 7/14/21/28, ouverts à 5 pièces gagnées réparées incluses, perdus si inatteignable).
- 1.6 : `core/themes.ts` (noms, allowedThemes = sans les mois voisins, refusalReason/chooseTheme pour le workflow, drawTheme avec hasard injectable, rappel à partir du 25, scheduleProblems). `public/data/themes.json` créé vide `{}`.
- 1.7 : `storage/progress.ts` (format validé, un essai par jour, réparation, coffres vus, lecture/écriture sûres), `migrations.ts`, `backup.ts` (code + JSON, import = remplacement). Couverture 100 % étendue à `src/lib/storage/`. **Phase 1 terminée.**
- Phase 2 : `ui/coco/` — Coco.svelte (corps, bras, jambes, accessoires), CocoFace.svelte (6 émotions), Accessory.svelte (6 thèmes, parties back/body/face/head/hand), animations CSS (respiration, clignement, saut, larme, tête pensive, zzz), `phrases.ts` (humour décalé, piques toujours suivies d'un « tqt / c'est ok / abandonne pas », vérifié par test). Démo dev : `#/dev/coco` (absente du build prod). Aperçu : `docs/coco.png`.
- Mises à jour PWA : vérification au retour au premier plan + toutes les heures, rechargement automatique (testé en simulation).
- Affichage verrouillé (demande utilisateur) : pas de zoom (viewport + `ui/viewport.ts`), écran fixe sans rebond (seuls les `.scroll` défilent), safe-areas iPhone, pas de sélection de texte (sauf champs de saisie, 16 px min).

- Phase 3 : `app/app.svelte.ts` (état global, écrans, sauvegarde), `data/questions.ts` (fetch + zod), pages Home (route + Coco + bulle + bouton), Quiz (Traduire, feedback, explication), Result (pièce animée, coffre, confettis), Onboarding (prénom, mini-test d'anglais, notifications + tuto iPhone), Settings (sauvegarde code/fichier, restauration), Archive / MonthView / Recap ; décors parallaxe des 6 thèmes ; rappel du 25. Stockage v2 (`recapsSeen`, migration v1→v2 testée). Statut `off` = jours avant la première partie (pas comptés). Mise à jour PWA en mode `prompt` : rechargement reporté pendant un quiz. Parcours testés sous Playwright (iPhone 13), 0 erreur console.

- Phase 4 (4.1–4.4) : prompt final (agent `contenu`) ; `scripts/prepare-day.ts` (thème tiré au sort si absent, difficulté, historique compact → `.cache/`), `validate-questions.ts` (zod + nom + thème du mois + anti-doublon Dice > 0.8 contre l'historique ET dans le fichier ; `--check` sans écrire, sinon met à jour `public/data/history/<theme>.json`), `choose-theme.ts` ; logique pure dans `scripts/lib/` (testée 100 %). Workflows `generate.yml` (cron 5h17 UTC, Claude Code Action + OAuth, 1 nouvel essai, données protégées, commit des seuls fichiers attendus, relance deploy) et `choose-theme.yml`. Relu par `relecteur` (push silencieux + injection d'inputs corrigés).

- 5.3 Notifications VALIDÉES le 15/12 : secrets `VAPID_PRIVATE_KEY` + `PUSH_SUBSCRIPTIONS` (1 iPhone) ajoutés, envoi forcé « 1/1 notification envoyée », reçue sur le téléphone. Le code d'abonnement est maintenant affiché dans un cadre sélectionnable (Réglages). 2e joueur : ajouter son code → `[code1,code2]`.
- Relais d'abonnements (inscription auto des téléphones, sans limite de 2) : code prêt et poussé (`relay/`, `scripts/lib/relay.ts`, testé 100 %), INACTIF tant que `RELAY_URL` est vide. EN ATTENTE (utilisateur, « plus tard ») : compte Cloudflare gratuit + jeton « Edit Cloudflare Workers » via le formulaire sécurisé → `npx tsx scripts/relay-deploy.ts` → copier l'URL dans `RELAY_URL` (core/push.ts) → push. D'ici là, `PUSH_SUBSCRIPTIONS` (manuel) fonctionne.
- Photos (demande « il en manque, j'en veux pour toutes ») : l'app essaie la photo principale de l'article `wiki`, puis sa galerie (`page/media-list`), puis l'article de la bonne réponse ; photo en hauteur affichée entière sur fond flou ; `srcset` 500/960/1280 selon l'écran ; les 5 photos du jour préchargées dès le début du quiz (cache du service worker → hors ligne). Workflow `illustrations` (manuel + après chaque push de questions) : rapport X/Y dans le résumé du run. Stock 15→21/12 : 35/35 avec photo. Routine quotidienne : étape 8 corrige les `wiki` sans photo.
- Route et animations (demande « améliore la route, les animations, l'app ») : route en relief (bord ombré), chemin parcouru doré qui se dessine (400 ms), pièces en cascade autour du jour, pièces à venir plus discrètes, drapeau « Arrivée » au 31 ; retour d'un quiz gagné → la pièce fait une pirouette + éclats, Coco saute (`app.celebrate`) ; score qui défile au résultat ; réponses du quiz qui arrivent l'une après l'autre ; écrans qui glissent en entrant. Tout coupé si mouvement réduit.
- Refonte route (demande « refais le design de la route, des niveaux et du décor, des trucs quali ») : route pavée en relief (ombre + tranche + joints), partie parcourue pavée d'or qui se dévoile + étincelles (`RoadPath.svelte`) ; niveaux = pièces épaisses sur socle (`Coin.svelte`, `Pedestal.svelte`, `coin-look.ts`), or / bronze (fissurée) / argent (à venir), pièce du jour plus grande qui flotte avec halo ; coffre 2.5D qui s'ouvre au retour si la pièce fêtée est la 5e du bloc (`Chest.svelte`) ; défilement doux jusqu'à la pièce du jour à l'arrivée ; décor en 2 plans : collines + nuages en parallaxe, 30 objets 2.5D (5 par thème) posés du côté libre de la route entre chaque pièce. En-tête extrait (`HomeHeader.svelte`).
- Retours « trop chargé » + « haut clair / bas noir sur iPhone » : barre d'état iPhone en `black-translucent` + bande peinte en `--c-status` (couleur profonde du thème, fond pour Pop) ; `theme-color` suit le fond du thème (Android). Route plus sobre : 1 objet toutes les 3 pièces, plus de nuages, étincelles 1 sur 3, plus d'étoile/cadenas sur les pièces. Quiz : progression en 5 mini-pièces (`CoinTrack`, or juste / bronze faux), série « 🔥 ×N » dès 2 bonnes réponses d'affilée (`comboOf`, testé), carte question et réponses en relief (on enfonce le bouton). Résultat : grande pièce sur socle (pirouette si gagné, chute si raté), halo doré discret, bilan des 5 réponses en mini-pièces.
- Phase 5 (5.1–5.2) : `core/push.ts` (10 textes, 9h Paris, décodage de clé), `public/push-sw.js` (push + clic, importé par le SW), `PushCode.svelte` (abonnement → code à copier ; message si clé absente), désabonnement en désactivant ; `scripts/notify.ts` + `scripts/lib/subscriptions.ts` (zod, 2 appareils max, aucun secret affiché) ; `notify.yml` (cron 7h02 et 8h02 UTC, `force` pour tester). Clé publique = variable de repo `VAPID_PUBLIC_KEY` injectée au build. Testé : script (hors 9h, sans questions, envoi en échec), écran Réglages sans clé (Playwright, 0 erreur).

- Phase 6 : accessoires refaits (posés sur Coco avec ombre portée, objets tenus par un pouce, nœud papillon Finance, ampoule sur ressort ; aperçu `docs/coco-accessoires.png`). Lighthouse : perf 99, bonnes pratiques 100, accessibilité 92 (seule pénalité : zoom bloqué, demandé). Relecture `relecteur` corrigée : questions rechargées seules après 8h30 / retour du réseau, réparation qui expire à minuit pendant le quiz, un seul essai même en 2 onglets, prénom enregistré à la frappe, import qui remplace aussi une « version plus récente », copie du code sécurisée, « J'ai déjà une sauvegarde » dès le premier écran, récap affiché au changement de mois sans relancer.

- Génération sans jeton (demande utilisateur) : tâche planifiée Claude Code quotidienne 5h43 Paris → `prompts/daily-session.md` ; `generate.yml` passé en manuel. Stock Pop Culture du 15 au 21/12 (35 questions sans actu, relues, historique `public/data/history/pop.json`) ; décembre = Pop. Historique désormais trié par date.

- Refonte visuelle (demande utilisateur) : fond d'ambiance, cartes en relief, boutons dégradés, accueil en capsule ; quiz centré (carte question + réponses centrées, ✓/✕) ; fiche de réponse avec photo Wikipédia + « Le savais-tu ? » (champ `wiki`, `core/illustration.ts`, `data/illustration.ts`, `ui/quiz/Reveal.svelte`) ; stock 15→21/12 illustré.

- Récupération (demande utilisateur « restaure tout ») : `storage/rescue.ts` retrouve les copies de secours `coco:progress:corrupt:*`, sauve jour par jour ce qui est valide et fusionne avec la progression actuelle (qui garde la priorité). Bouton « Tout restaurer » sur l'accueil (bannière), le 1er écran et les Réglages. Testé (unitaires 100 % + Playwright).
- Suppression (demande utilisateur « supprimer ma sauvegarde ») : Réglages → « Supprimer ma progression » → confirmation → `clearAllProgress` efface `coco:progress` et les copies de secours (rien d'autre), retour au 1er écran. Testé (unitaire + Playwright).

## Bugs connus
-

## À tester sur appareil
- Photos des questions : vérifier qu'elles s'affichent sur téléphone (impossible à tester ici : Wikipédia bloque les serveurs cloud) et que chaque titre `wiki` du stock donne une bonne photo.
- 0.3 : installation réelle sur iPhone (Safari → Sur l'écran d'accueil) et Android (non testable ici).
- Affichage : vérifier sur iPhone/Android que le pincement ne zoome pas et que rien ne se sélectionne à l'appui long.

## Bloquants / questions ouvertes
- Tâche planifiée « Coco — questions du jour » : accès en écriture au dépôt ajouté et vérifié le 15/12 (push --dry-run OK). Première vraie génération le 22/12.
- Hypothèse : base Vite `/coco/` (nom du repo) ; surchargeable via `BASE_PATH`.
- Hypothèse : une pièce ratée le jour même n'est réparable qu'à partir du lendemain (un seul essai par jour, SPEC §4.5).
- Hypothèse : jours 29–31 sans coffre (pas de bloc de 7) ; les pièces réparées comptent pour les coffres.
- Hypothèse : on ne peut changer que le thème d'un mois futur (pas le mois en cours) ; un thème est interdit s'il est celui du mois d'avant OU d'après.
- Décembre 2026 = Pop Culture (stock écrit à l'avance, à remodifier plus tard selon l'utilisateur).
- Hypothèse : réparer un jour du mois Anglais utilise le niveau ACTUEL du joueur (s'il l'a changé entre-temps).
- À prévoir : jour sans fichier de questions (génération ratée) = compté comme manqué pour l'instant.

## Photos ciblées (2026-12-15)
- Champ `photo` (mots-clés Commons) sur les 35 questions du stock ; affiché en priorité ; rapport `illustrations` = fichier retenu par question.

- 2026-12-17 : stock 17→21 = 25/25 photos fixées en `File:…` ; routine du matin corrige les photos seule (2 passes max, aucune question à l'utilisateur).

## Améliorations 2026-12-18
- Sons doux synthétisés (Web Audio, aucun fichier) : bonne réponse qui monte avec la série, erreur, victoire/défaite, coffre ; réglage « Sons » (clé séparée `coco:prefs`, progression inchangée).
- Défi entre joueurs : bouton « Défier un ami » sur le résultat → carte PNG 1080² + texte façon 🟡⚫ (aucune réponse dévoilée), partage natif ou copie.
- Icône refaite avec la vraie mascotte (page dev `#/dev/icon`, capture Playwright 1024 px puis réductions) + écran de démarrage assorti.
- Relecture « Revoir mes réponses » (ma réponse, la bonne, l'explication) sur le résultat.
- Pastille sur l'icône quand le quiz attend (Badging API ; aussi à la réception du rappel).
- iPhone : icône figée à l'installation (aucune app web ne peut la changer) → guide « nouvelle icône » proposé une fois (copie du code de sauvegarde + 3 étapes), rouvrable dans Réglages ; bouton « Coller mon code » à la restauration. `ICON_VERSION` dans storage/prefs.ts : +1 à chaque nouvelle icône.
- Écran de démarrage : sortie en fondu + zoom de l'icône.
- Nouvelle icône iPhone simplifiée : « Préparer » copie UN lien `…/coco/#sauvegarde=COCO1.…` (adresse + sauvegarde, ancre jamais envoyée au serveur) ; collé dans Safari, la progression est reprise ; dans la nouvelle app, « Récupérer ma progression » lit le presse-papiers d'un geste.
- Écran plein bord : variables `--safe-t/-r/-b/-l` ; fonds jusqu'au bord bas (plus de bande), seuls boutons et fins de listes s'écartent de la barre de geste ; bande de la barre d'état en fondu. Manifeste et theme-color initiaux aux couleurs de l'icône (démarrage Android cohérent).

## Apprendre et progresser (2026-12-18)
- Stockage v3 : `picks` (réponses du jour) et `bonus` par jour (migration 2→3 sans conversion).
- Menu (bouton en haut à droite de la route) : Révision (5 dernières erreurs, hors route), Mon carnet (questions + photos + explications par mois), Statistiques (taux, séries, mois, thèmes), Succès (11 médailles, toast à l'accueil), Mes routes, Réglages.
- Bonus du dimanche : après le quiz, une question de la semaine (ratée de préférence) ; réussie → 💎 sur la pièce. core/learn, core/stats, core/achievements testés à 100 %.
- Taille du texte (Normal / Grand / Très grand) dans Réglages : `--text-scale` sur les tokens `--fs-*`.
- Décor de saison discret sur la route (neige, pétales, lucioles, feuilles ; `seasonOf`), coupé si mouvement réduit.
- Coco marche de la pièce d'hier à celle du jour quand on gagne (RoadMarker).

## À faire plus tard

## Idées (v2)
- Blender (demande utilisateur) : rendu 3D figé pour l'icône de l'app / écran de démarrage (Phase 6). Coco animé reste en SVG 2,5D (animations, poids, retouches).
- Sons, partage du score, défi entre les 2 joueurs, widget.

## Dernière session
- Date : 2026-12-15
- Résumé : kit découpé en fichiers ; Phase 0 terminée ; Phases 1 et 2 terminées ; « fais tout » demandé par l'utilisateur ; affichage verrouillé ; repo relié à github.com/lMcfly/coco.
