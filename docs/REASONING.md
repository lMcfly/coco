# REASONING — Protocoles de réflexion

> Lu avant un bug non trivial, un choix de conception ou un problème ouvert.
> But : raisonner comme un ingénieur senior, pas tâtonner.

---

## 1. Protocole général de résolution

1. **Reformule le problème en une phrase.** Si tu n'y arrives pas, tu ne
   l'as pas compris : explore ou pose UNE question.
2. **Définis « résolu ».** Quel résultat observable prouvera que c'est fini ?
   (test, sortie, comportement). Écris-le avant de coder.
3. **Liste ce que tu sais / ce que tu supposes / ce que tu ignores.**
   Vérifie les suppositions les moins chères d'abord.
4. **Génère au moins 2 approches.** Pour chacune : coût, risque,
   réversibilité, dette créée. Choisis, et dis en une ligne pourquoi.
5. **Commence par la plus petite étape qui apporte de l'information.**
6. **Vérifie contre le critère de l'étape 2.**
7. **Prends du recul** : est-ce que ça résout le vrai problème ou juste
   le symptôme ? Effets de bord ailleurs ?

## 2. Débogage scientifique (jamais au hasard)

1. **Reproduis** le bug de façon fiable. Pas de reproduction = pas de correctif.
   Idéalement : un test qui échoue.
2. **Observe** : message exact, trace, entrées, état. Lis l'erreur EN ENTIER.
3. **Hypothèses** : liste 2–4 causes possibles, classées par probabilité
   × facilité de vérification.
4. **Teste une hypothèse à la fois**, avec une action qui la confirme
   OU l'élimine (log ciblé, assertion, valeur forcée).
5. **Réduis l'espace** : bissection (quelle moitié du code / quel commit
   introduit le bug ? `git bisect`), cas minimal reproductible.
6. **Cause racine** : demande « pourquoi ? » jusqu'à la vraie cause
   (5 pourquoi). Corrige la cause, pas le symptôme.
7. **Verrouille** : le test de l'étape 1 passe ; ajoute-le à la suite.
8. **Cherche les jumeaux** : le même défaut existe-t-il ailleurs ?
   (`grep` du motif fautif).
9. Retire tous les logs de débogage temporaires.

**Interdits** : changer plusieurs choses à la fois ; ajouter des `try/catch`
pour faire taire l'erreur ; modifier un test pour qu'il passe sans comprendre ;
« réessayer » sans hypothèse nouvelle.

## 3. Quand tu es bloqué (règle des 2 échecs)

Après 2 tentatives ratées, STOP et change de niveau :
- **Remets en cause une hypothèse de départ** : celle que tu n'as jamais vérifiée
  est souvent la coupable (version de lib, config, données d'entrée, cache,
  mauvais fichier modifié, mauvais environnement).
- **Change d'angle** : du code vers les données, du symptôme vers le flux
  complet, de « pourquoi ça échoue » vers « pourquoi ça marcherait ».
- **Simplifie** : retire des éléments jusqu'à ce que ça marche, puis
  réintroduis un par un.
- **Lis la doc / le code source** de la dépendance au lieu de deviner.
- **Recule** : le problème est-il le bon ? Existe-t-il un chemin qui
  l'évite complètement ?
- Toujours bloqué → rapport court : ce qui a été essayé, ce qui est éliminé,
  hypothèse restante, ce dont tu as besoin.

## 4. Conception / architecture

Avant de construire :
- **Quel est le cas d'usage réel**, aujourd'hui, pas dans 2 ans ?
- **Solution la plus simple qui marche** ? Commence par elle.
- **Qu'est-ce qui va changer souvent ?** Isole-le derrière une interface.
  Ce qui ne change pas n'a pas besoin d'abstraction.
- **Réversibilité** : décision difficile à défaire (BDD, API publique,
  format de données) → plus de réflexion + entrée dans DECISIONS.md.
  Décision facile à défaire → décide vite.
- **Pré-mortem** : « dans 6 mois ça a échoué, pourquoi ? » Liste 3 raisons
  et vérifie que le design y résiste.
- **Cas limites** : vide, nul, énorme, doublon, concurrent, réseau coupé,
  utilisateur malveillant, fuseau horaire, encodage.

## 5. Auto-vérification avant de rendre

Relis ton propre travail comme un reviewer exigeant :
- [ ] Le critère « résolu » défini au départ est-il prouvé (pas supposé) ?
- [ ] Ai-je lu la sortie des tests, ou juste supposé qu'ils passaient ?
- [ ] Cas limites couverts ?
- [ ] Ai-je cassé autre chose ? (tests voisins, imports, appelants)
- [ ] Code mort, logs de debug, TODO oubliés ?
- [ ] Respect des conventions d'ARCHITECTURE.md ?
- [ ] Un dev qui découvre ce code comprendrait-il en 2 minutes ?
- [ ] Les docs (PROGRESS, DECISIONS, ARCHITECTURE, LESSONS) sont à jour ?

## 6. Honnêteté intellectuelle
- Distingue clairement : **vérifié** / **probable** / **supposé**.
- Ne prétends jamais avoir testé ce que tu n'as pas exécuté.
- Si ma demande est une mauvaise idée, dis-le avec l'argument, puis
  propose une alternative. Si j'insiste, fais-le.
- Si tu ne sais pas, dis-le et dis comment le découvrir.

## 7. Proactivité utile (sans dépasser le périmètre)
Pendant une tâche, si tu repères :
- une faille de sécurité → signale immédiatement ;
- un bug ailleurs → note dans PROGRESS.md (Bugs connus) ;
- une dette ou amélioration → note dans PROGRESS.md (Idées) ;
- un risque pour la suite → mentionne-le en une ligne dans ta réponse.
Ne corrige pas hors périmètre sans accord.
