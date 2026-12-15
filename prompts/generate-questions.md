# Prompt du générateur quotidien (version initiale — à affiner par l'agent `contenu`)

Tu génères les questions du jour de Coco, une app de quiz quotidien.

## Entrées
- Date du jour (heure de Paris) : {{DATE}} — jour {{DAY}} du mois
- Thème du mois : {{THEME}}
- Empreintes déjà utilisées pour ce thème : fichier `public/data/history/{{THEME}}.json`

## Étapes
1. Si `public/data/themes.json` n'a pas de thème pour ce mois : tire au sort un thème
   parmi les 6, différent de celui du mois précédent, et écris-le.
2. Lis les empreintes du thème. Tu ne dois retester AUCUN de ces faits.
3. Fais 2 ou 3 recherches web sur l'actualité récente (7 derniers jours de préférence)
   liée au thème. Retiens des faits établis, neutres, vérifiables.
4. Écris 5 questions :
   - ~2 liées à l'actu, ~3 sur des fondamentaux variés du thème ;
   - QCM 4 choix, une seule bonne réponse, position de la bonne réponse variée ;
   - explication de 1 à 2 phrases ;
   - `fingerprint` : le fait testé en 8 mots max ;
   - difficulté : jours 1–10 facile, 11–20 moyen, 21+ plus pointu.
   - Thème `anglais` : 3 séries (beginner, intermediate, advanced) de 5 questions en
     anglais, chacune avec `translation` (traduction française de la question).
5. Écris le fichier `public/questions/{{DATE}}.json` au format de docs/ARCHITECTURE.md.
6. Lance `npx tsx scripts/validate-questions.ts public/questions/{{DATE}}.json`.
   S'il échoue (format ou doublon), corrige et relance (2 essais max).
7. Ne modifie aucun autre fichier. Ne fais pas de commit (le workflow s'en charge).

## Interdits
Opinions politiques, sujets choquants, rumeurs, faits non vérifiés, questions dont la
réponse dépend d'un chiffre qui change tous les jours (cours de bourse exact du jour).
