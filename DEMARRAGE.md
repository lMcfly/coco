# DÉMARRAGE — Lancer Coco (pour toi)

## Étape 1 — Créer le repo GitHub (5 min)
1. Crée un compte si besoin : https://github.com/signup
2. Crée le repo : https://github.com/new
   - Nom : `coco`
   - **Public** (obligatoire pour GitHub Pages gratuit ; aucun secret n'est dans le code)
   - Coche « Add a README file »
3. Active GitHub Pages : dans le repo → **Settings → Pages** → Source : **GitHub Actions**.
4. Autorise les workflows à écrire : **Settings → Actions → General** → « Workflow
   permissions » → **Read and write permissions** → Save.

## Étape 2 — Installer Claude Code sur ton ordinateur
- Guide officiel : https://code.claude.com/docs
- Connecte-toi avec ton compte Claude (ton abonnement), PAS avec une clé API.
- Vérifie avec `/status` dans Claude Code que tu utilises bien ton abonnement.

## Étape 3 — Préparer le dossier
```
git clone https://github.com/<ton-pseudo>/coco.git
cd coco
```
Dézippe le kit dans ce dossier (CLAUDE.md à la racine, docs/, prompts/, .claude/).

## Étape 4 — Lancer Claude Code
Dans le dossier `coco`, lance `claude`, puis colle :

> Lis CLAUDE.md et docs/PROGRESS.md. On démarre la Phase 0. Fais l'étape 0.1,
> vérifie, commit + push, mets à jour PROGRESS.md, puis dis-moi en 3 lignes ce qui est fait.

Ensuite, à chaque nouvelle session :

> Lis docs/PROGRESS.md et fais la prochaine étape.

## Étape 5 — Le jeton pour la génération quotidienne (à la Phase 4)
1. Dans ton terminal : `claude setup-token` → copie le jeton affiché.
2. Repo → **Settings → Secrets and variables → Actions → New repository secret**
   - Nom : `CLAUDE_CODE_OAUTH_TOKEN` — Valeur : le jeton.
3. Action officielle utilisée : https://github.com/anthropics/claude-code-action
⚠️ Ne crée JAMAIS de secret `ANTHROPIC_API_KEY` : ce serait l'API payante.

## Étape 6 — Notifications (à la Phase 5)
1. Sur ton ordinateur : `npx web-push generate-vapid-keys` → deux clés s'affichent.
2. Repo → **Settings → Secrets and variables → Actions** :
   - onglet **Variables** → `VAPID_PUBLIC_KEY` = la clé publique (elle est publique : l'app
     en a besoin au build) ;
   - onglet **Secrets** → `VAPID_PRIVATE_KEY` = la clé privée (ne la montre à personne).
3. Repo → **Actions → deploy → Run workflow** (pour que l'app reçoive la clé publique).
4. Sur chaque téléphone : ouvre Coco → Réglages → Activer les notifications → **Copier le code**.
5. Secret `PUSH_SUBSCRIPTIONS` = `[code1]` (ou `[code1, code2]` pour 2 téléphones).
6. Test : **Actions → notify → Run workflow** en cochant « Envoyer maintenant »
   (il faut que les questions du jour existent).
Sur iPhone : ouvre l'app dans Safari → Partager → **Sur l'écran d'accueil**, puis ouvre-la
depuis l'icône pour activer les notifications.
Si un téléphone change (ou réinstalle l'app), recopie son code dans le secret.

## Choisir le thème du mois
Repo → onglet **Actions** → « choose-theme » → **Run workflow** → choisis le thème.
(Aussi possible depuis l'appli GitHub sur téléphone.)

## Économiser tes limites d'usage
- Une session = une étape du plan. Après chaque étape : `/clear`.
- Session qui s'allonge : `/compact`.
- Optionnel : le skill Caveman pendant les longues sessions de code.
- La génération quotidienne consomme peu ; si tu arrives à la limite, attends la
  réinitialisation plutôt que d'accepter des crédits API payants.
