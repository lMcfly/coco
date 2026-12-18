<script lang="ts">
  // Révision : les questions ratées récemment, rejouées sans toucher à la route.
  import { onMount } from 'svelte';
  import { app } from '../lib/app/app.svelte';
  import { missedItems } from '../lib/core/learn';
  import type { Question } from '../lib/schema/question';
  import type { LearnItem } from '../lib/core/learn';
  import NoteCard from '../lib/ui/learn/NoteCard.svelte';
  import Button from '../lib/ui/common/Button.svelte';
  import PageHeader from '../lib/ui/common/PageHeader.svelte';
  import Coco from '../lib/ui/coco/Coco.svelte';
  import { lastPlayed, loadPlayedDays } from '../lib/ui/learn/played';
  import PracticeRun from '../lib/ui/learn/PracticeRun.svelte';
  import { play } from '../lib/ui/sound/sound';

  const MAX = 5;
  let questions = $state<Question[] | null>(null);
  let items = $state<LearnItem<Question>[]>([]);
  let playing = $state(false);
  let score = $state<number | null>(null);

  onMount(async () => {
    const dates = lastPlayed(app.progress, 30, (d) => !!app.progress.days[d]?.picks);
    const missed = missedItems(await loadPlayedDays(app.progress, dates), MAX);
    items = missed;
    questions = missed.map((m) => m.question);
  });

  function finish(s: number) {
    score = s;
    playing = false;
    play(s === questions?.length ? 'win' : 'chest');
  }

  const home = () => app.go({ name: 'home' });
</script>

{#if playing && questions}
  <PracticeRun
    {questions}
    seed="revision-{app.today}"
    onclose={() => (playing = false)}
    onfinish={finish}
  />
{:else}
  <div class="page">
    <PageHeader title="Révision" onback={home} />
    <div class="scroll">
      <main>
        {#if questions === null}
          <Coco emotion="thinking" theme={app.theme} size={110} />
        {:else if score !== null}
          <Coco
            emotion={score === questions.length ? 'very-happy' : 'happy'}
            theme={app.theme}
            size={130}
          />
          <h2>{score}/{questions.length} retenues !</h2>
          <p class="soft">Chaque révision ancre un peu plus les bonnes réponses.</p>
          <Button size="lg" onclick={() => ((score = null), (playing = true))}>
            Encore une fois
          </Button>
          <Button variant="ghost" onclick={home}>Retour à la route</Button>
        {:else if questions.length === 0}
          <Coco emotion="very-happy" theme={app.theme} size={130} />
          <h2>Rien à réviser !</h2>
          <p class="soft">Aucune question ratée ces derniers temps. Bravo, cerveau d’or.</p>
          <Button variant="ghost" onclick={home}>Retour à la route</Button>
        {:else}
          <Coco emotion="thinking" theme={app.theme} size={130} />
          <h2>{questions.length} question{questions.length > 1 ? 's' : ''} à revoir</h2>
          <p class="soft">
            Tes dernières erreurs, pour t’entraîner. La route n’est pas touchée : zéro risque.
          </p>
          <Button size="lg" onclick={() => (playing = true)}>C’est parti</Button>
          <ul class="list" aria-label="Questions à revoir">
            {#each items as item (item.question.id)}<li><NoteCard {item} /></li>{/each}
          </ul>
        {/if}
      </main>
    </div>
  </div>
{/if}

<style>
  .page {
    height: 100%;
    display: grid;
    grid-template-rows: auto 1fr;
  }
  main {
    min-height: 100%;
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
  .soft {
    color: var(--c-text-soft);
    max-width: 320px;
  }
  /* Les erreurs, en fiches repliées (réponse + explication au toucher). */
  .list {
    list-style: none;
    width: min(100%, 520px);
    margin: var(--sp-3) 0 0;
    padding: 0;
    display: grid;
    gap: var(--sp-2);
    text-align: left;
  }
</style>
