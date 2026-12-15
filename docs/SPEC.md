# SPEC — Coco

> Source de vérité fonctionnelle. Lire seulement la section utile.

## 1. Vision
Une app de quiz quotidien qu'on a envie d'ouvrir chaque jour : 5 questions, 2 minutes,
une route qui avance, une mascotte attachante. Utilisateurs : 2 personnes max,
chacune sur son propre appareil (iPhone ou Android).

## 2. Thèmes
| id | Nom | Langue des questions |
|---|---|---|
| `anglais` | Anglais | anglais (bouton « Traduire ») |
| `finance` | Finance – Banque | français |
| `culture` | Culture G | français |
| `histoire-geo` | Histoire – Géo | français |
| `francais` | Français (langue, grammaire, orthographe, expressions, littérature) | français |
| `pop` | Pop Culture (cinéma, séries, musique, jeux vidéo, internet) | français |

### Règles du thème du mois
- Un seul thème par mois, **partagé** par les 2 joueurs.
- Un thème peut revenir, mais **jamais deux mois d'affilée**.
- Choix : workflow GitHub `choose-theme` (déclenchement manuel, menu déroulant des 6
  thèmes), utilisable depuis l'appli GitHub mobile. Le script refuse le thème du mois
  en cours.
- À partir du 25, l'app affiche un rappel « Choisis le thème du mois prochain » avec
  le lien direct vers le workflow.
- Si rien n'est choisi au 1er : tirage au sort parmi les thèmes autorisés (fait par le
  générateur).
- Stockage : `public/data/themes.json` → `{ "2026-12": "finance", "2027-01": "anglais" }`.

## 3. Questions du jour
- 5 questions QCM, 4 choix, 1 seule bonne réponse, + explication courte (1–2 phrases)
  affichée après la réponse.
- Lien avec l'actualité : environ 2 questions sur 5 liées à l'actu récente du thème,
  les autres sur des fondamentaux. Variation naturelle des sous-sujets.
- **Jamais de répétition** : ni question identique, ni même fait reformulé (voir §8).
- Difficulté : niveau grand public qui monte doucement au fil du mois
  (jours 1–10 facile, 11–20 moyen, 21+ un peu plus pointu).
- **Mois Anglais** : 3 séries de 5 (débutant / moyen / avancé). Chaque joueur reçoit la
  série de son niveau. Chaque question a sa traduction française (bouton « Traduire »,
  traduction de la question seulement, pas des réponses). Contenu : vocabulaire,
  grammaire, expressions, compréhension d'une phrase d'actu, faux amis.
- Disponibles dès la génération du matin (~8h30, heure de Paris).

## 4. Déroulé d'un quiz
1. Écran d'accueil : Coco + la route + gros bouton « Le quiz du jour ».
2. Une question par écran, barre de progression 1/5…5/5.
3. Réponse → retour immédiat (vert/rouge doux, petite animation de Coco) + explication
   → bouton « Suivant ».
4. Écran de fin : score /5, réaction de Coco, la pièce du jour qui s'anime sur la route.
5. Un seul essai par quiz (pas de nouvel essai sur une case déjà gagnée).

## 5. Route et progression
- La route d'un mois = une pièce par jour du mois (28 à 31 pièces), en zigzag
  vertical, défilement fluide, Coco posé sur la pièce du jour.
- États d'une pièce :
  - **à venir** : grise, verrouillée ;
  - **du jour** : brillante, pulse doucement, bulle « C'est parti ! » ;
  - **gagnée** (score ≥ 3/5) : pièce d'or gravée, +1 case ;
  - **ratée** (score < 3/5) : pièce fissurée, réparable (même règle qu'un jour manqué) ;
  - **manquée** (jour passé sans quiz) : pièce **fissurée** ;
  - **perdue** : fissurée depuis plus de 7 jours → grise définitivement.
- **Réparation** : pendant 7 jours, toucher une pièce fissurée relance le quiz de CE jour,
  avec ses questions d'origine. Score ≥ 3/5 → la pièce devient gagnée (animation de
  réparation). Score < 3 → reste fissurée (on peut retenter dans le délai, sans limite).
  Délai (validé) : du lendemain du jour jusqu'à J+7 inclus (pièce du 8 → réparable du 9
  au 15, perdue le 16). Une pièce ratée se répare comme un jour manqué.
- On ne recule jamais. Le score du mois = pièces gagnées / jours écoulés.
- Fin de mois : écran récap (pièces gagnées, meilleure série, thème suivant), la route
  est archivée (consultable dans « Mes routes »).
- Coffres sur la route tous les 7 jours : s'ouvrent si au moins 5 des 7 pièces sont
  gagnées → petite récompense visuelle (nouvel accessoire de Coco, confettis).
- Série (« streak ») : nombre de jours consécutifs gagnés, affiché avec une flamme
  dorée. Une réparation ne restaure pas la série.

## 6. Coco
- Mascotte : **une pièce d'or vivante**, ronde, yeux ovales, joues roses, petits bras et
  jambes. Original, sans ressemblance avec une autre app. Dessinée en SVG maison
  (`src/lib/ui/coco/`), découpée en parties animables (corps, yeux, bouche, bras, accessoire).
- Accessoire selon le thème du mois :
  - Anglais : chapeau melon + gravure £
  - Finance – Banque : cravate + petites lunettes
  - Culture G : ampoule gravée au-dessus de la tête
  - Histoire – Géo : casque d'explorateur + boussole
  - Français : béret + plume
  - Pop Culture : lunettes de soleil + casque audio
- Émotions (états SVG) : neutre, content, très content (5/5, saute), triste (rouge doux),
  pensif (pendant la question), endormi (avant 8h30 / quiz déjà fait).
- Phrases courtes et variées de Coco (fichier `src/lib/ui/coco/phrases.ts`),
  **humour décalé, parfois limite** (demande utilisateur du 2026-12-15) : Coco se moque
  surtout de lui-même (une pièce qui parle), peut piquer après une erreur, mais **chaque pique finit par rassurer** (« tqt », « c'est ok »,
  « abandonne pas »). Jamais blessant.

## 7. Décor de la route par thème
Fond et éléments SVG légers qui défilent avec la route (parallaxe douce) :
- Anglais : bus à impériale, cabine téléphonique, horloge de tour, parapluie.
- Finance – Banque : coffre-fort, courbes boursières, lingots, tirelire.
- Culture G : ampoules, livres, globe, loupe.
- Histoire – Géo : carte au trésor, colonnes antiques, montagnes, boussole.
- Français : plumes, encrier, livres, lettres flottantes.
- Pop Culture : clap de cinéma, notes de musique, manette, étoiles.
Palette par thème (variables CSS), toujours lisible (contraste ≥ 4.5:1 pour le texte).

## 8. Anti-répétition
- `public/data/history/<theme>.json` : pour chaque question passée, une **empreinte**
  courte : `{ "d": "2026-12-15", "f": "taux directeur BCE définition" }` (≤ 8 mots,
  le fait testé, pas la question).
- Le générateur reçoit la liste des empreintes du thème (compacte) et doit éviter tout
  fait déjà testé.
- Contrôle après génération (`scripts/validate-questions.ts`) : refuse si une empreinte
  est identique ou très proche (similarité normalisée de mots > 0.8) d'une existante.
- Si l'historique d'un thème dépasse 400 empreintes : ne transmettre que les 400 plus
  récentes + un résumé des sous-sujets déjà couverts.

## 9. Premier lancement (par appareil)
1. Accueil de Coco (animation d'entrée).
2. Prénom du joueur.
3. Niveau d'anglais : mini-test de 5 questions (une par niveau croissant) qui
   propose un niveau, ou choix direct (débutant / moyen / avancé). Modifiable dans Réglages.
4. Activer les notifications (avec tuto iPhone : « Partager → Sur l'écran d'accueil »
   d'abord, sinon les notifications ne sont pas possibles).

## 10. Notifications
- « Op op op ! Le quiz du jour t'attend 🪙 » (texte varié, 10 variantes) chaque jour
  à partir de 9h (heure de Paris), seulement si les questions du jour existent.
- Technique : Web Push (clés VAPID). Comme il n'y a pas de serveur, l'app affiche
  l'abonnement de l'appareil sous forme de code à copier ; l'utilisateur le colle dans
  le secret GitHub `PUSH_SUBSCRIPTIONS` (tableau JSON, 2 entrées max). Le workflow
  `notify` envoie les pushs.
- Gestion de l'heure d'été : le cron tourne à 7h et 8h UTC, le script n'envoie que si
  l'heure de Paris est 9h.
- iOS : nécessite l'app ajoutée à l'écran d'accueil (iOS 16.4+).

## 11. Sauvegarde
- Progression stockée sur l'appareil (localStorage, via `src/lib/storage/` uniquement),
  avec un numéro de version de schéma et migrations.
- Réglages → « Sauvegarder ma progression » : export d'un code/fichier, et import.
  (Protège contre un changement de téléphone ou un effacement du navigateur.)

## 12. Hors périmètre (v1)
Comptes, classement entre joueurs, synchronisation entre appareils, mode hors-ligne
complet pour les jours futurs, sons (v2 éventuelle), plus de 2 joueurs.
