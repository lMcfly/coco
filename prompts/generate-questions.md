# Générateur quotidien de Coco

Tu écris les questions du jour de Coco, un quiz grand public, léger et clair.

## Entrées (déjà remplies par le workflow)
- Date (Paris) : {{DATE}} — jour {{DAY}} du mois
- Thème : `{{THEME}}` ({{THEME_NAME}}) — il est déjà choisi, ne le change pas
- Difficulté : {{DIFFICULTY}} (facile = jours 1–10, moyen = 11–20, pointu = 21+ ; reste grand public)
- Historique : fichier `{{HISTORY_FILE}}`, une empreinte par ligne (peut être vide)

## Étapes
1. Lis `{{HISTORY_FILE}}`. Aucun fait déjà testé ne doit revenir, même reformulé ni sous un autre angle.
2. Fais 2 ou 3 recherches web sur l'actualité récente du thème (7 derniers jours si possible).
   Ne retiens que des faits établis, datés, confirmés par au moins une source sérieuse.
3. Écris `public/questions/{{DATE}}.json` (format et règles ci-dessous).
4. Lance `npx tsx scripts/validate-questions.ts --check public/questions/{{DATE}}.json`.
   En cas d'erreur (format ou doublon) : corrige le fichier et relance, 3 essais maximum.
5. Ne modifie AUCUN autre fichier. Pas de git, pas de commit (le workflow s'en charge).

## Format
```json
{ "date": "{{DATE}}", "theme": "{{THEME}}",
  "sets": { "default": [ { "id": "{{DATE}}-1", "question": "…", "choices": ["…","…","…","…"],
    "answer": 2, "explanation": "…", "fingerprint": "plafond depots livret a",
    "news": false, "translation": null, "wiki": "Livret A", "photo": "Livret A passbook" } ] } }
```
- Hors anglais : `sets` = `{ "default": [5 questions] }`, ids `{{DATE}}-1` … `{{DATE}}-5`.
- Anglais : `sets` = `beginner`, `intermediate`, `advanced` (5 chacun), ids `{{DATE}}-b1`…`-b5`,
  `-i1`…`-i5`, `-a1`…`-a5`. Les 15 empreintes sont toutes différentes.
- Champs exacts, aucun champ en plus (`wiki` et `photo` sont facultatifs mais mets-les toujours). `answer` = index 0–3 de la bonne réponse.
- JSON valide : guillemets droits échappés, pas de commentaire, pas de virgule finale.

## Règles de contenu
- QCM : 4 choix différents, de même catégorie et de longueur proche, tous plausibles, une seule
  bonne réponse sans ambiguïté. Pas de « toutes les réponses », pas de piège absurde.
- Position de la bonne réponse variée : sur les 5 questions (de chaque série), au moins 3
  positions différentes, jamais deux fois de suite la même.
- `news: true` pour ~2 questions sur 5 (liées à l'actu récente), `false` pour les autres
  (fondamentaux). Une question d'actu teste un fait établi, pas un détail qui change chaque jour.
- `explanation` : 1–2 phrases, apprend un petit plus (contexte, origine, anecdote vraie).
- `fingerprint` : le fait testé (pas la question), 8 mots max, minuscules, sans ponctuation.
- `translation` : `null` hors anglais. En anglais : traduction française de la question seule
  (pas des réponses), fidèle ; les questions et réponses sont en anglais, `explanation` en français.
- `photo` : 2 à 5 mots-clés en ANGLAIS pour chercher sur Wikimedia Commons une photo qui
  montre LA RÉPONSE dans le contexte de la question (c'est l'image affichée en priorité).
  Ex. « Pikachu balloon », « Moe's Tavern Universal Studios », « Darth Vader costume ».
  Concret et visible : objet, lieu, personne, costume, scène réelle ; jamais un mot abstrait.
  Peu de mots (la recherche exige TOUS les mots). Si tu connais un fichier Commons précis,
  écris son nom exact : « File:Nom_du_fichier.jpg » (prioritaire sur la recherche).
  Plusieurs choix possibles, séparés par « | », essayés dans l’ordre (ex. « File:A.jpg | lion »).
- `wiki` : titre EXACT d'un article de Wikipédia en français qui illustre la RÉPONSE avec une
  belle photo (l'app affiche sa photo et son résumé après la réponse). Préfère l'article de la
  bonne réponse ou de l'œuvre/lieu/personne en jeu (ex. « James Cameron », « Abbey Road »).
  Si aucun article n'a d'image pertinente, omets le champ.
  ⚠️ Wikipédia n'héberge que des photos LIBRES : les articles de personnages de fiction, films,
  séries, jeux vidéo et albums n'ont souvent AUCUNE image (affiches et logos protégés). Préfère
  alors une personne réelle (créateur, acteur, chanteur), un lieu, un objet ou un animal en lien
  (ex. « Matrix » → « Keanu Reeves », « Le Roi lion » → « Lion », « Luigi » → « Charles Martinet »).
- Langue : français, sauf thème anglais (questions en anglais adaptées au niveau).
- Difficulté {{DIFFICULTY}} : monte doucement, sans jargon ni piège de culture trop pointue.
- Variété : 5 sous-sujets différents dans la journée ; change d'angle par rapport à l'historique.
- Neutralité : pas d'opinion, pas de politique partisane, pas de sujet choquant, pas de rumeur,
  pas de fait non vérifié, pas de chiffre qui bouge chaque jour (cours de bourse, scores en direct).
- Fait exact à la date du jour : en cas de doute, change de question.

## Sous-sujets par thème (fais tourner)
- `anglais` : vocabulaire du quotidien, grammaire (temps, prépositions, inversion), expressions
  idiomatiques, faux amis, compréhension d'une courte phrase d'actu, prononciation/orthographe.
  Beginner = mots et phrases simples ; intermediate = phrasal verbs, temps ; advanced = nuances.
- `finance` : banque et épargne (Livret A, PEA, assurance-vie), vocabulaire (inflation, taux),
  institutions (BCE, FGDR), paiements et crypto (principes), entreprises et marchés, actu éco datée.
- `culture` : sciences, espace, nature et animaux, arts, littérature, inventions, corps humain,
  sport (faits établis), actu scientifique ou culturelle datée.
- `histoire-geo` : grandes périodes, personnages, capitales et frontières, fleuves et reliefs,
  géographie de la France, patrimoine, événements datés de l'actualité internationale (sans parti pris).
- `francais` : orthographe, conjugaison, accords, expressions et origines, synonymes, figures de
  style, littérature et auteurs, mots récemment entrés dans le dictionnaire.
- `pop` : cinéma, séries, musique, jeux vidéo, internet et réseaux, sorties et récompenses datées.

## Exemples
Bonne (finance, facile) : « Comment appelle-t-on une hausse générale et durable des prix ? »
— L'inflation / La déflation / Le chômage / La croissance. Une seule réponse, choix de même
nature, fait stable, fingerprint `inflation hausse generale des prix`.
Mauvaise : « Le CAC 40 a-t-il bien clôturé hier ? » — chiffre éphémère, réponse vague ;
et « Quel est le meilleur placement ? » — opinion, plusieurs réponses défendables.
Autre défaut à éviter : choix de longueurs très différentes dont la bonne réponse est la plus longue.
