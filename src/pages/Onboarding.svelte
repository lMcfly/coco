<script lang="ts">
  import RestoreSheet from '../lib/ui/settings/RestoreSheet.svelte';
  import RescueCopies from '../lib/ui/settings/RescueCopies.svelte';
  import { fly } from 'svelte/transition';
  import { app } from '../lib/app/app.svelte';
  import { ENGLISH_LEVEL_NAMES, ENGLISH_TEST, levelFromScore } from '../lib/core/english-test';
  import { ENGLISH_LEVELS, type EnglishLevel } from '../lib/core/themes';
  import { NAME_MAX_LENGTH, setNotifications, setPlayer } from '../lib/storage/progress';
  import Bubble from '../lib/ui/common/Bubble.svelte';
  import Button from '../lib/ui/common/Button.svelte';
  import Coco from '../lib/ui/coco/Coco.svelte';
  import { pickPhrase } from '../lib/ui/coco/phrases';
  import type { Emotion } from '../lib/ui/coco/types';
  import { DUR, ms } from '../lib/ui/motion';
  import { askPermission, canNotify, isInstalled, isIos, syncPush } from '../lib/ui/notifications';
  import IosInstallTip from '../lib/ui/onboarding/IosInstallTip.svelte';
  import { markIconCurrent } from '../lib/ui/app-icon';
  import { findBackupCode, importBackup } from '../lib/storage/backup';

  // Nouvelle installation : elle a déjà l'icône actuelle, pas besoin du guide.
  markIconCurrent();

  type Step = 'welcome' | 'name' | 'level' | 'test' | 'result' | 'notifications';

  let step = $state<Step>('welcome');
  let restoreOpen = $state(false);
  let name = $state('');
  let level = $state<EnglishLevel>('beginner');
  let testIndex = $state(0);
  let testScore = $state(0);

  const cleanName = $derived(name.trim());
  const needsInstall = $derived(isIos() && !isInstalled());
  const emotion = $derived<Emotion>(
    step === 'welcome' || step === 'result' ? 'very-happy' : step === 'test' ? 'thinking' : 'happy',
  );
  const bubble = $derived.by(() => {
    if (step === 'welcome') return pickPhrase('welcome', 'onboarding');
    if (step === 'name') return 'Et toi, comment tu t’appelles ?';
    if (step === 'level') return `Enchanté ${cleanName} ! Et ton anglais, il ressemble à quoi ?`;
    if (step === 'test') return 'Cinq petites questions, de plus en plus corsées.';
    if (step === 'result')
      return `${testScore}/5 ! Je te propose le niveau ${ENGLISH_LEVEL_NAMES[level]}.`;
    return 'Dernière chose : je peux te prévenir quand le quiz est prêt ?';
  });

  function answerTest(choice: number) {
    if (choice === ENGLISH_TEST[testIndex]?.answer) testScore++;
    if (testIndex + 1 < ENGLISH_TEST.length) testIndex++;
    else {
      level = levelFromScore(testScore);
      step = 'result';
    }
  }

  function chooseLevel(l: EnglishLevel) {
    level = l;
    step = 'notifications';
  }

  // Un geste : lit le presse-papiers (lien de déménagement ou code), sinon ouvre le collage.
  let recoverError = $state('');
  async function recover() {
    try {
      const text = await navigator.clipboard.readText();
      if (!findBackupCode(text)) throw new Error('vide');
      if (!app.restore(importBackup(text))) throw new Error('écriture');
      app.go({ name: 'home' });
    } catch {
      recoverError = 'Pas de sauvegarde copiée : colle ton code ou choisis le fichier.';
      restoreOpen = true;
    }
  }

  async function finish(withNotifications: boolean) {
    const granted = withNotifications ? await askPermission() : false;
    app.update((p) => setNotifications(setPlayer(p, cleanName, level), granted));
    syncPush(granted);
    app.go({ name: 'home' });
  }
</script>

<div class="scroll">
  <main>
    <div class="hero">
      <Bubble text={bubble} />
      <Coco {emotion} size={step === 'welcome' ? 190 : 130} />
    </div>

    {#key step}
      <section in:fly={{ y: 30, duration: ms(DUR.slow) }}>
        {#if step === 'welcome'}
          <h1>Coco</h1>
          <p class="soft">5 questions par jour, 2 minutes, une route de pièces d’or.</p>
          <Button size="lg" onclick={() => (step = 'name')}>On y va !</Button>
          <Button variant="ghost" onclick={recover}>Récupérer ma progression</Button>
          {#if recoverError}<p class="soft" role="status">{recoverError}</p>{/if}
          <RescueCopies ondone={() => app.progress.player && app.go({ name: 'home' })} />
        {:else if step === 'name'}
          <label for="name">Ton prénom</label>
          <input
            id="name"
            bind:value={name}
            maxlength={NAME_MAX_LENGTH}
            autocomplete="given-name"
            enterkeyhint="next"
            onkeydown={(e) => e.key === 'Enter' && cleanName && (step = 'level')}
          />
          <Button size="lg" disabled={!cleanName} onclick={() => (step = 'level')}>
            Continuer
          </Button>
        {:else if step === 'level'}
          <Button size="lg" onclick={() => (step = 'test')}>Faire le mini-test</Button>
          <p class="soft">ou choisis directement :</p>
          <div class="levels">
            {#each ENGLISH_LEVELS as l (l)}
              <Button variant="soft" onclick={() => chooseLevel(l)}>
                {ENGLISH_LEVEL_NAMES[l]}
              </Button>
            {/each}
          </div>
        {:else if step === 'test'}
          {@const q = ENGLISH_TEST[testIndex]!}
          <p class="count">Question {testIndex + 1}/5</p>
          <h2 lang="en">{q.question}</h2>
          <div class="choices">
            {#each q.choices as choice, i (i)}
              <Button variant="soft" onclick={() => answerTest(i)}>
                <span lang="en">{choice}</span>
              </Button>
            {/each}
          </div>
        {:else if step === 'result'}
          <Button size="lg" onclick={() => (step = 'notifications')}>Parfait !</Button>
          <p class="soft">ou un autre niveau :</p>
          <div class="levels">
            {#each ENGLISH_LEVELS.filter((l) => l !== level) as l (l)}
              <Button variant="soft" onclick={() => chooseLevel(l)}>
                {ENGLISH_LEVEL_NAMES[l]}
              </Button>
            {/each}
          </div>
        {:else}
          {#if needsInstall}
            <p>
              Sur iPhone, les notifications marchent seulement si Coco est sur l’écran d’accueil :
            </p>
            <IosInstallTip />
            <Button size="lg" variant="soft" onclick={() => finish(false)}>Plus tard</Button>
          {:else if canNotify()}
            <p class="soft">
              Une petite notif vers 9h quand le quiz est prêt. Promis, pas de spam.
            </p>
            <Button size="lg" onclick={() => finish(true)}>Oui, préviens-moi</Button>
            <Button variant="ghost" onclick={() => finish(false)}>Non merci</Button>
          {:else}
            <p class="soft">Ton navigateur ne gère pas les notifications. Pas grave !</p>
            <Button size="lg" onclick={() => finish(false)}>C’est parti</Button>
          {/if}
          <p class="soft small">Modifiable à tout moment dans les réglages.</p>
        {/if}
      </section>
    {/key}
  </main>
</div>

{#if restoreOpen}
  <RestoreSheet onclose={() => (restoreOpen = false)} ondone={() => app.go({ name: 'home' })} />
{/if}

<style>
  main {
    min-height: 100%;
    display: grid;
    align-content: center;
    gap: var(--sp-5);
    padding: var(--sp-5) var(--sp-4);
    max-width: 480px;
    margin: 0 auto;
    text-align: center;
  }
  .hero {
    display: grid;
    justify-items: center;
    gap: var(--sp-2);
  }
  section {
    display: grid;
    gap: var(--sp-3);
  }
  h1,
  h2,
  p {
    margin: 0;
  }
  h1 {
    font-size: var(--fs-2xl);
  }
  label {
    font-weight: var(--fw-bold);
  }
  input {
    min-height: 56px;
    padding: 0 var(--sp-4);
    border: 2px solid var(--c-decor-soft);
    border-radius: var(--radius-md);
    background: var(--c-surface);
    color: var(--c-text);
    text-align: center;
    font-weight: var(--fw-bold);
    font-size: var(--fs-lg);
  }
  input:focus {
    outline: none;
    border-color: var(--c-accent);
  }
  .levels,
  .choices {
    display: grid;
    gap: var(--sp-2);
  }
  .count,
  .soft {
    color: var(--c-text-soft);
  }
  .small {
    font-size: var(--fs-sm);
  }
</style>
