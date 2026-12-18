<script lang="ts">
  // Mode survie : questions déjà jouées, sans fin, une seule vie ; une partie par jour.
  // En dessous : les dernières erreurs, en fiches, pour réviser à son rythme.
  import { onMount } from 'svelte';
  import { app } from '../lib/app/app.svelte';
  import { minutesUntilParis, waitLabel } from '../lib/core/dates';
  import { missedItems, type LearnItem } from '../lib/core/learn';
  import {
    canPlaySurvival,
    recordSurvival,
    SURVIVAL_MIN,
    survivalDeck,
  } from '../lib/core/survival';
  import type { Question } from '../lib/schema/question';
  import { loadPrefs, updatePrefs } from '../lib/storage/prefs';
  import Button from '../lib/ui/common/Button.svelte';
  import Confetti from '../lib/ui/common/Confetti.svelte';
  import ActionBar from '../lib/ui/common/ActionBar.svelte';
  import PageHeader from '../lib/ui/common/PageHeader.svelte';
  import Coco from '../lib/ui/coco/Coco.svelte';
  import NoteCard from '../lib/ui/learn/NoteCard.svelte';
  import { lastPlayed, loadPlayedDays } from '../lib/ui/learn/played';
  import SurvivalRun from '../lib/ui/learn/SurvivalRun.svelte';
  import { play } from '../lib/ui/sound/sound';

  let pool = $state<Question[] | null>(null);
  let missed = $state<LearnItem<Question>[]>([]);
  let record = $state(loadPrefs(localStorage).survival);
  let deck = $state<Question[] | null>(null);
  let result = $state<{ score: number; newBest: boolean } | null>(null);

  const canPlay = $derived(canPlaySurvival(record, app.today));
  const wait = $derived(waitLabel(minutesUntilParis(app.now, 0)));

  onMount(async () => {
    const days = await loadPlayedDays(app.progress, lastPlayed(app.progress, 120));
    pool = days.flatMap((d) => d.questions);
    missed = missedItems(days, 5);
  });

  function save(score: number) {
    const r = recordSurvival(record, app.today, score);
    record = r.record;
    updatePrefs(localStorage, { survival: r.record });
    return r.newBest;
  }

  function start() {
    if (!pool || !canPlay) return;
    save(0); // la partie compte dès qu'elle commence (pas de seconde chance en quittant)
    deck = survivalDeck(pool, `survie-${app.today}`);
  }

  function end(score: number) {
    const best = record.best;
    deck = null;
    const newBest = save(score) && score > best;
    result = { score, newBest };
    play(newBest ? 'win' : score > 0 ? 'chest' : 'lose');
  }

  const home = () => app.go({ name: 'home' });
</script>

{#if deck}
  <SurvivalRun {deck} best={record.best} onend={end} />
{:else}
  {#if result?.newBest}<Confetti />{/if}
  <div class="page">
    <PageHeader title="Survie" onback={home} />
    <div class="scroll">
      <main>
        {#if pool === null}
          <Coco emotion="thinking" theme={app.theme} size={110} />
        {:else if result}
          <Coco emotion={result.newBest ? 'very-happy' : 'happy'} theme={app.theme} size={120} />
          <p class="big">{result.score}</p>
          <h2>
            {result.newBest
              ? 'Nouveau record !'
              : `bonne${result.score > 1 ? 's' : ''} réponse${result.score > 1 ? 's' : ''} d’affilée`}
          </h2>
          <p class="soft">Record : {record.best} · Prochaine partie dans {wait}</p>
        {:else if pool.length < SURVIVAL_MIN}
          <Coco emotion="thinking" theme={app.theme} size={120} />
          <h2>Bientôt débloqué</h2>
          <p class="soft">
            Joue encore quelques quiz : la survie pioche dans les questions que tu as déjà vues.
          </p>
        {:else}
          <Coco emotion={canPlay ? 'happy' : 'sleeping'} theme={app.theme} size={120} />
          <h2>Une vie. Des questions sans fin.</h2>
          <p class="soft">
            Les questions de tes anciens quiz s’enchaînent. Une erreur et c’est fini. Une partie par
            jour.
          </p>
          <p class="best">🏆 Record : <strong>{record.best}</strong></p>
          {#if !canPlay}
            <p class="soft">Aujourd’hui : {record.lastScore} d’affilée.</p>
          {/if}
        {/if}

        {#if missed.length && !result}
          <h3>Tes dernières erreurs</h3>
          <ul class="list" aria-label="Dernières erreurs">
            {#each missed as item (item.question.id)}<li><NoteCard {item} /></li>{/each}
          </ul>
        {/if}
      </main>
    </div>
    <ActionBar>
      {#if result}
        <Button size="lg" onclick={home}>Retour à la route</Button>
      {:else if pool && pool.length >= SURVIVAL_MIN}
        {#if canPlay}
          <Button size="lg" onclick={start}>❤️ Jouer</Button>
        {:else}
          <Button size="lg" variant="soft" disabled>Revanche dans {wait}</Button>
        {/if}
      {/if}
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
    min-height: 100%;
    display: grid;
    align-content: center;
    justify-items: center;
    gap: var(--sp-3);
    padding: var(--sp-4);
    text-align: center;
  }
  h2,
  h3,
  p {
    margin: 0;
  }
  h3 {
    margin-top: var(--sp-4);
    justify-self: start;
    color: var(--c-text-soft);
    font-size: var(--fs-sm);
  }
  .soft {
    color: var(--c-text-soft);
    max-width: 320px;
  }
  .big {
    font-size: 4rem;
    font-weight: var(--fw-bold);
    line-height: 1;
    color: var(--c-accent);
  }
  .best {
    padding: var(--sp-1) var(--sp-3);
    border-radius: var(--radius-pill);
    background: color-mix(in srgb, var(--coin-gold) 22%, var(--c-surface));
  }
  .list {
    list-style: none;
    width: min(100%, 520px);
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--sp-2);
    text-align: left;
  }
</style>
