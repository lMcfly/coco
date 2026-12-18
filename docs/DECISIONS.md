# DECISIONS — Coco

> Choix déjà tranchés. Ne pas les rediscuter sans raison nouvelle. Plus récent en haut.

### 2026-12-15 — Relais d'abonnements Cloudflare (demande utilisateur)
- **Contexte** : coller chaque code de téléphone dans un secret GitHub ne passe pas à l'échelle (« je ne pourrai pas l'avoir pour tous les joueurs »).
- **Choix** : petit Worker Cloudflare gratuit (`relay/`, stockage KV) : l'app y inscrit le téléphone en activant les notifications ; le workflow notify lit la liste avec un jeton OIDC GitHub (aucun secret partagé) et retire les abonnements expirés. Limite : 50 téléphones, services de notification connus seulement, CORS limité au site.
- **Exception assumée** à « zéro serveur » : offre gratuite sans carte, aucune donnée personnelle (adresses techniques de notification seulement).
- **Rejeté** : écrire les secrets depuis l'app (jeton exposé), Firebase/Supabase (plus lourd).
- **Conséquence** : le secret `PUSH_SUBSCRIPTIONS` reste accepté (fusionné) mais devient facultatif. Déploiement du relais : `scripts/relay-deploy.ts` (jeton Cloudflare, jamais dans le repo).

### 2026-12-15 — Illustrations et refonte visuelle (demande utilisateur)
- **Choix** : chaque question peut avoir `wiki` (titre d'un article Wikipédia FR, facultatif : anciens fichiers valides). C'est le TÉLÉPHONE qui charge le résumé (`/api/rest_v1/page/summary`, CORS ouvert) : photo + court texte « Le savais-tu ? », crédit = lien vers la page du fichier (auteur + licence). Mis en cache (Workbox CacheFirst, 60 j). Photo montrée APRÈS la réponse (elle trahirait la réponse avant). Sans photo : Coco du thème à la place.
- **Pourquoi** : Wikimedia et Openverse renvoient 429 aux serveurs cloud (sessions et Actions) ; les téléphones ne sont pas bloqués. Aucune clé, aucun coût.
- **Design** : fond d'ambiance en dégradé selon le thème, matières en relief (`--surface-raised`, `--c-hairline`, `--c-sheen`), question et réponses centrées, fiche de réponse qui monte du bas.

### 2026-12-15 — Génération par tâche planifiée Claude Code (demande utilisateur)
- **Choix** : la génération quotidienne passe par une tâche planifiée Claude Code cloud (5h43 Paris, nouvelle session chaque jour) qui suit `prompts/daily-session.md` : mêmes scripts (prepare / validate / historique), commit + push direct sur main (déclenche deploy). Raison : pas de jeton `CLAUDE_CODE_OAUTH_TOKEN` à créer (demande un terminal). `generate.yml` reste en secours (lancement manuel, planification retirée).
- **Conséquence** : pas de nouvel essai automatique si la session échoue (relancer la tâche à la main) ; stock d'avance possible (un jour déjà présent est sauté).
- **Rejeté** : clé API Anthropic (payante).

### 2026-12-15 — Notifications (Phase 5)
- **Choix** : `web-push` (dev, utilisé seulement dans Actions) ; clé VAPID publique dans le code (`core/push.ts`, publique par nature ; le proxy de session empêche de créer des variables GitHub), privée en **secret** `VAPID_PRIVATE_KEY` uniquement ; gestionnaire `push` dans `public/push-sw.js` importé par le SW Workbox (`importScripts`) plutôt que de passer en `injectManifest` ; sujet VAPID = URL du repo (pas d'e-mail personnel).

### 2026-12-15 — Génération quotidienne (Phase 4)
- **Choix** : tout le déterministe est fait par des scripts (thème, difficulté, historique, validation, commit) ; Claude n'écrit que `public/questions/<date>.json`, avec des outils limités (lecture/écriture, recherche web, validation `--check`). `themes.json` et l'historique sont restaurés après Claude ; seuls les fichiers attendus sont commités. Le push par `GITHUB_TOKEN` ne déclenchant pas `deploy`, le workflow le lance par `gh workflow run`. Similarité = coefficient de Dice sur les mots normalisés. `tsx` ajouté (dev) pour lancer les scripts TS.
- **Rejeté** : laisser Claude committer/pousser (moins sûr) ; jeton personnel (PAT) pour déclencher deploy (secret de plus).

### 2026-12-15 — Écrans (Phase 3)
- **Choix** : pas de routeur — un état `screen` (union typée) dans `app.svelte.ts`, transitions par `{#key}` ; stockage v2 (`recapsSeen`) via migration ; jours avant la première partie = `off` (un nouveau joueur ne démarre pas avec 14 jours « manqués ») ; mise à jour PWA en mode `prompt` appliquée automatiquement sauf pendant un quiz (reportée à la fin).
- **Rejeté** : svelte-routing / SvelteKit (inutile pour 8 écrans sans URL partageable).

### 2026-12-15 — Stockage local (validé par l'utilisateur)
- **Choix** : clé fixe `coco:progress` + champ `version` (au lieu de `coco:v1`, qui forcerait à changer de clé à chaque version) ; seuls les faits sont stockés (scores, dates), pas les statuts ni la série. Import d'une sauvegarde = remplacement (confirmation côté UI).

### 2026-12-15 — Règles de réparation (validées par l'utilisateur)
- **Choix** : pièce ratée = réparable comme un jour manqué ; fenêtre J+1 → J+7 inclus, essais illimités ; perdue à J+8. Réparation réussie → `repairedOn` (ne compte pas pour la série). Statut de pièce dérivé du score + dates, jamais stocké.

### 2026-12-15 — Affichage verrouillé (demande utilisateur)
- **Choix** : zoom interdit (viewport `user-scalable=no` + blocage des gestes en JS car Safari iOS ignore en partie la balise), page fixe (`body` fixed, overflow hidden), défilement seulement dans `.scroll`, `user-select: none` partout sauf champs de saisie.
- **Conséquence** : pas de zoom d'accessibilité → les tailles de texte (tokens) doivent rester généreuses.

### 2026-12-15 — Format des questions (validé par l'utilisateur)
- **Choix** : format de docs/ARCHITECTURE.md tel quel, schéma zod strict (champs inconnus refusés). Ids : `<date>-<n>` (ex. `-b1` pour les séries anglaises). Exemples dans `tests/fixtures/questions/` et non dans `public/questions/` pour ne pas publier de fausses questions ni polluer l'historique anti-répétition.

### 2026-12-15 — Dates et couverture
- **Choix** : jours = chaînes `AAAA-MM-JJ` calculées via `Intl` (Europe/Paris) ; arithmétique en jours UTC purs (insensible à l'heure d'été) ; aucune lib de dates. `npm test` = Vitest + couverture v8 avec seuil 100 % sur `src/lib/core/`.
- **Rejeté** : date-fns-tz / Temporal polyfill (poids inutile pour ce besoin).

### 2026-12-15 — Tokens et thèmes
- **Choix** : thème appliqué par `data-theme` sur <html> ; police système arrondie (`ui-rounded`, aucun fichier de police à charger) ; contrastes vérifiés par test sur `tokens.css` (source unique).
- **Rejeté** : police web auto-hébergée (poids en plus, gain faible).

### 2026-12-15 — PWA : mise à jour et cache
- **Choix** : (remplacé par `prompt` + rechargement auto hors quiz, voir Écrans) `registerType: autoUpdate` (pas de bouton « mettre à jour ») ; app précachée ; `questions/` et `data/` en NetworkFirst (timeout 5 s, 45 jours max) pour toujours avoir les questions du jour en ligne et rester utilisable hors ligne sur les jours déjà vus. Icônes générées par `@vite-pwa/assets-generator` (dev) depuis `public/icons/coco.svg`.

### 2026-12-15 — Outillage et chemin de base
- **Choix** : Vite `base` = `/coco/` (GitHub Pages de projet), surchargeable par `BASE_PATH` ; TS strict renforcé (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`) ; ESLint flat config + Prettier ; tests dans `tests/`.
- **Conséquence** : si le repo change de nom, changer `BASE_PATH` ou `vite.config.ts`.

### 2026-12-15 — Réparation : la pièce fissurée
- **Choix** : jour manqué = pièce fissurée, réparable 7 jours avec les questions d'origine ; après → grise. On ne recule jamais.
- **Rejeté** : jokers achetables, double quiz du lendemain.

### 2026-12-15 — Mascotte : Coco la pièce
- **Choix** : pièce d'or vivante, accessoire selon le thème du mois ; route faite de pièces.
- **Rejeté** : noix de coco, perroquet, petit savant, caméléon, cocon, bulle, tirelire, nuage.

### 2026-12-15 — Thème partagé, pas deux mois d'affilée
- **Choix** : un thème commun aux 2 joueurs, choisi via un workflow GitHub manuel ; tirage au sort si aucun choix au 1er.
- **Conséquence** : le thème vit dans le repo (`public/data/themes.json`), pas sur l'appareil.

### 2026-12-15 — Niveau d'anglais par joueur
- **Choix** : test au premier lancement ; le mois Anglais génère 3 séries (débutant/moyen/avancé).

### 2026-12-15 — Génération via l'abonnement Claude, pas l'API
- **Contexte** : éviter tout coût supplémentaire.
- **Choix** : Claude Code Action dans GitHub Actions avec `CLAUDE_CODE_OAUTH_TOKEN` (abonnement).
- **Rejeté** : API Anthropic payante (`ANTHROPIC_API_KEY`) — interdite dans ce projet.
- **Conséquence** : consomme un peu des limites d'usage de l'abonnement.

### 2026-12-15 — Pas de serveur
- **Choix** : GitHub Pages + Actions ; progression locale par appareil ; Web Push avec abonnements stockés en secret GitHub.
- **Rejeté** : Firebase/Supabase (compte en plus, inutile pour 2 joueurs).
- **Conséquence** : pas de synchronisation entre appareils → export/import de sauvegarde.

### 2026-12-15 — Stack : Svelte 5 + Vite + TypeScript, PWA
- **Choix** : Svelte (léger, animations natives fluides), TS strict, vite-plugin-pwa.
- **Rejeté** : React (plus lourd pour ce besoin), app native (stores, compte développeur).

### 2026-12-15 — Champ `photo` dans les JSON de questions (demande utilisateur)
- **Choix** : `photo` facultatif (≤ 80 car.) = mots-clés anglais cherchés sur Wikimedia Commons ; l'image trouvée passe avant celle de l'article `wiki`.
- **Pourquoi** : la photo d'un article Wikipédia montre souvent autre chose que la réponse ; l'utilisateur veut une image en lien avec la réponse ET le sujet.
- **Compatibilité** : facultatif → les anciens JSON restent valides ; sans `photo`, chaîne précédente (wiki → recherche de la réponse).

### 2026-12-18 — Préférences hors progression ; défi sans serveur
- **Choix** : préférence « sons » dans une clé séparée `coco:prefs` (valeur par défaut si illisible) : le format validé de `coco:progress` ne bouge pas.
- **Défi** : un joueur = un téléphone et zéro serveur → défi façon carte de score partagée par message (image + texte), pas de lien à paramètres (sur iPhone un lien ouvre Safari, dont le stockage est séparé de l'app installée).

### 2026-12-18 — Progression v3 (demande utilisateur : révision, carnet, stats, bonus)
- **Choix** : ajout facultatif `picks` (index des réponses) et `bonus` par jour ; version 3 + migration identité (une ancienne version de l'app voit « version plus récente » et n'écrase rien).
- **Succès / taille du texte** : dans `coco:prefs` (préférences de l'appareil), recalculés depuis la progression.
- **Bonus** : pas de 6e question générée (format des JSON inchangé) : question de la semaine, de préférence ratée.

### 2026-12-18 — Joker 50/50 (progression v4) et classement sans serveur
- **Joker** : 1 joker par coffre ouvert (`chestsSeen`), 1 par quiz du jour (pas en réparation). Jour marqué `joker: true` (facultatif) → version 4 + migration identité, même logique que v3.
- **Classement** : pas de serveur → le message « Défier un ami » contient une carte `COCO-R1.…` (nom, points du mois, pièces, série). L'ami colle le message dans Classement ; les cartes vivent dans `coco:prefs.friends` (max 5). Points = bonnes réponses du mois, départage par pièces dorées. Quand le relais sera installé, il pourra échanger ces cartes tout seul.

### 2026-12-18 — Classement semaine/mois, champion, ambiances, raccourcis
- **Carte de classement** : 7e champ facultatif `week` (points depuis lundi) ; les anciennes cartes (6 champs) restent lisibles (semaine = 0). Une carte par ami ET par mois (max 12) pour garder le mois passé → « Champion du mois » (succès 👑) calculé, rien de stocké en plus.
- **Ambiances** (`coco:prefs.skin`) : `data-skin` sur <html>, prioritaire sur le thème du mois ; débloquées à 2/4/6/8/11 succès ; contrastes testés comme les thèmes.
- **web.dev** : raccourcis d'icône (`?ouvrir=classement|revision|stats`), captures pour la fiche d'installation Android (hors précache), `launch_handler` focus-existing, squelette de chargement du quiz.

### 2026-12-18 — Transitions d'écran et notifications empilées (web.dev)
- **View Transitions** : `app.go` passe par `navigate()` → `document.startViewTransition(() => flushSync(...))`, glissement avant/arrière selon la profondeur de l'écran. Sans l'API (iOS < 18) ou en mouvement réduit : ancien fondu Svelte, rien ne casse.
- **Toasts** : une seule pile (`ui/toast`), `<output aria-live>`, 3 visibles max, non bloquante (pointer-events), `view-transition-name` propre pour ne pas glisser avec l'écran. Remplace les messages en ligne (succès, copie, partage, classement, sauvegarde).

### 2026-12-18 — Feuilles à glisser, Coco partagé, installation Android, réseau
- **Feuilles** : geste vers le bas sur la poignée (bande du haut, `touch-action: none` + capture du pointeur) pour ne pas gêner le défilement du contenu ; Échap ferme aussi.
- **Coco partagé** : `view-transition-name: coco` sur UN seul Coco par écran (route, quiz, résultat), posé sur un élément à la taille de Coco (sinon déformation).
- **Installation** : `beforeinstallprompt` gardé ; proposé par notification à un joueur qui revient (≥ 2 jours joués), au plus 1 fois / semaine (`coco:prefs.installAsked`), + bouton dans Réglages.
- **Réseau** : notification « Le réseau est coupé… » / « Réseau revenu ! » (formulation conseillée par web.dev).

### 2026-12-18 — Menus revus (retour utilisateur : menus « pas dingue », saut au retour, trop de défilement)
- **Menu** : en-tête « toi » (série, pièces, succès) + liste groupée avec l'info du moment par ligne ; tient sur un écran.
- **Retour sans saut** : la route garde sa position par mois pendant la visite (Map en `<script module>`) ; la remontée animée ne se fait qu'à l'ouverture de l'app ou pour fêter une pièce.
- **Glisser pour revenir** : depuis le bord gauche (28 px), écouteurs tactiles passifs ; au-delà de 90 px on « touche » le bouton Retour de l'écran (`data-back`), même chemin que le bouton.
- **Moins de défilement** : succès en 3 colonnes, carnet en fiches repliées (explication au toucher), Réglages en 3 onglets (Profil / Apparence / Sauvegarde) ; « Mes routes » retiré des Réglages (dans le menu).
- **Carnet retiré** (retour utilisateur : « pas fou ») : ses fiches ne gardent que l'utile, les questions ratées, affichées dans Révision sous le bouton pour les rejouer.

### 2026-12-18 — Mode survie (idée utilisateur) à la place de la révision
- Questions déjà jouées (120 derniers jours), mélangées de façon stable pour le jour, sans fin ; une seule vie ; une partie par jour, comptée dès le début (quitter = fin). Record dans `coco:prefs.survival` (pas dans la progression : rien à migrer). Succès « Survivant » à 10 d'affilée. Les dernières erreurs restent visibles en fiches sous le bouton.

### 2026-12-18 — Tout à portée de pouce, sans flou
- **Accueil** : barre du bas `[Menu] [action du jour] [❤️ Survie]`. Le menu quitte le haut droit pour le bas gauche. Quand le quiz est fait (et sans bonus), l'action du jour devient « ❤️ Mode survie » si la partie du jour est encore jouable.
- **Pages** : `ActionBar` en bas (retour rond à gauche, à la même place que le menu, puis l'action principale) ; le haut ne garde que le titre. Les onglets des Réglages sont dans la barre. Quitter un quiz reste en haut, exprès, pour éviter les sorties accidentelles.
- **Flou** : plus de `backdrop-filter` sur l'interface (en-tête et barres en fond plein ou en dégradé net). Restent seulement les flous décoratifs : fond photo de la réponse, halo des pièces.

### 2026-12-18 — Fond épuré, barres décollées du bord, easter egg
- **Fond** : collines du décor retirées (aplats aux bords nets, jugés moches) ; ciel en dégradé doux + lueur basse ; neige plus fine et inégale.
- **Barres du bas** : marge = `max(zone sûre, 12px) + 16px`, côtés 16px : les boutons ronds ne mordent plus sur les coins arrondis et la barre de geste de l'iPhone.
- **Easter egg** (idée utilisateur, ambiance RPG rétro, rien de copié) : 15 touches d'affilée sur Coco (< 800 ms d'écart) → 3 éclairs rouges à 2 Hz (sous le seuil WCAG de 3 flashs/s, aucun si mouvement réduit), Coco aux orbites noires et à l'œil rouge parle lettre par lettre avec des bips carrés, et finit par « ne refais plus jamais ça ». Logique dans `core/egg.ts` (testée).

### 2026-12-18 — Easter egg plus creepy, thème arcade original, boutons hors des bords
- **Musique** : l'utilisateur a proposé les notes d'un thème de jeu existant ; refusé (œuvre protégée, règle « rien de copié »). Boucle arcade **originale** à la place (`DREAD_LOOP`, ré mineur, carrés, 160 bpm, basse ré → si♭ → la → sol♯, triton final), jouée seulement si les sons sont activés.
- **Visuel** : pièce ternie et fendue, orbites qui coulent, œil rouge, sourire cousu, grain d'écran, lignes CRT, lettres « corrompues » pendant l'écriture ; Coco s'approche lentement, puis se jette en avant sur la dernière phrase (les deux yeux s'allument).
- **Bords** : toute barre du bas (accueil, pages, feuilles, « Suivant » après une réponse) garde `max(zone sûre, 24px)` sous elle ; « Suivant » n'en avait aucune et mordait sur la barre de geste. Écrans de questions calés en bas (`.thumb`) pour avoir les réponses sous le pouce.

### 2026-12-18 — Retour en haut à gauche (retour utilisateur : « boutons mal mis »)
- Le retour rond en bas des pages est annulé : retour en haut à gauche (convention iPhone) + glissement depuis le bord. En bas des pages : seulement l'action principale, en pleine largeur (`ActionBar`, masquée si vide). Onglets des Réglages de nouveau en haut (collants). Accueil inchangé dans l'esprit (menu bas gauche demandé), boutons alignés à 60 px.

### 2026-12-18 — Marge du bas fixe (`--bottom-gap`)
- Retour utilisateur sur iPhone : boutons encore sur la ligne de balayage, donc iOS y annonce une zone sûre trop faible (voire nulle). Marge unique `--bottom-gap = max(zone sûre, 34px) + 16px` utilisée par toutes les barres, feuilles, « Suivant », écrans de questions ; fin des listes : `max(zone sûre, 34px)`.
