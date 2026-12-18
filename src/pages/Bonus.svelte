<script lang="ts">
  // Question bonus du dimanche : une question de la semaine (de préférence ratée).
  // Réussie : un éclat 💎 sur la pièce du jour.
  import { onMount } from 'svelte';
  import { app } from '../lib/app/app.svelte';
  import { addDays } from '../lib/core/dates';
  import { pickBonus } from '../lib/core/learn';
  import type { Question } from '../lib/schema/question';
  import { recordBonus } from '../lib/storage/progress';
  import Button from '../lib/ui/common/Button.svelte';
  import Confetti from '../lib/ui/common/Confetti.svelte';
  import ActionBar from '../lib/ui/common/ActionBar.svelte';
  import PageHeader from '../lib/ui/common/PageHeader.svelte';
  import Coco from '../lib/ui/coco/Coco.svelte';
  import { lastPlayed, loadPlayedDays } from '../lib/ui/learn/played';
  import PracticeRun from '../lib/ui/learn/PracticeRun.svelte';
  import { play } from '../lib/ui/sound/sound';

  const date = app.today;
  let question = $state<Question | null | undefined>(undefined);
  let result = $state<boolean | null>(null);

  onMount(async () => {
    const week = addDays(date, -6);
    const dates = lastPlayed(app.progress, 6, (d) => d >= week && d < date);
    question = pickBonus(await loadPlayedDays(app.progress, dates), date)?.question ?? null;
  });

  function finish(score: number) {
    const ok = score === 1;
    app.update((p) => recordBonus(p, date, ok));
    result = ok;
    play(ok ? 'chest' : 'lose');
  }

  const home = () => app.go({ name: 'home' });
</script>

{#if question && result === null}
  <PracticeRun questions={[question]} seed="bonus-{date}" onclose={home} onfinish={finish} />
{:else}
  {#if result}<Confetti />{/if}
  <div class="page">
    <PageHeader title="Bonus du dimanche" onback={home} />
    <main>
      {#if question === undefined}
        <Coco emotion="thinking" theme={app.theme} size={110} />
      {:else if question === null}
        <Coco emotion="sad" theme={app.theme} size={120} />
        <p>Pas assez de quiz cette semaine pour un bonus. Rendez-vous dimanche prochain !</p>
      {:else}
        <div class="gem" class:won={result}>💎</div>
        <Coco emotion={result ? 'very-happy' : 'sad'} theme={app.theme} size={120} />
        <h2>{result ? 'Éclat gagné !' : 'Raté pour cette fois'}</h2>
        <p>
          {result
            ? 'Un éclat de diamant brille sur ta pièce du jour.'
            : 'Pas d’éclat cette semaine… mais maintenant tu connais la réponse !'}
        </p>
      {/if}
    </main>
    <ActionBar>
      {#if question}<Button size="lg" onclick={home}>Retour à la route</Button>{/if}
    </ActionBar>
  </div>
{/if}

<style>
  .page {
    height: 100%;
    display: grid;
    grid-template-rows: auto 1fr auto;
  }
  main {
    display: grid;
    place-content: center;
    justify-items: center;
    gap: var(--sp-3);
    padding: var(--sp-4);
    text-align: center;
  }
  h2,
  p {
    margin: 0;
  }
  p {
    color: var(--c-text-soft);
    max-width: 320px;
  }
  .gem {
    font-size: 3.5rem;
    filter: grayscale(1);
    opacity: 0.4;
  }
  .gem.won {
    filter: drop-shadow(0 0 18px rgb(120 200 255 / 0.9));
    opacity: 1;
    animation: gem 700ms var(--ease-bounce, ease-out) both;
  }
  @keyframes gem {
    from {
      transform: scale(0.2) rotate(-30deg);
      opacity: 0;
    }
  }
</style>
