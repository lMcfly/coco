<script lang="ts">
  // Carnet « Le savais-tu ? » : tout ce que tu as appris, mois par mois, avec les photos.
  import { app } from '../lib/app/app.svelte';
  import { monthOf, type MonthKey } from '../lib/core/dates';
  import { learnedItems, type LearnItem } from '../lib/core/learn';
  import type { Question } from '../lib/schema/question';
  import PageHeader from '../lib/ui/common/PageHeader.svelte';
  import Coco from '../lib/ui/coco/Coco.svelte';
  import { monthLabel } from '../lib/ui/format';
  import NoteCard from '../lib/ui/learn/NoteCard.svelte';
  import { lastPlayed, loadPlayedDays } from '../lib/ui/learn/played';

  const months = $derived(
    [...new Set(Object.keys(app.progress.days).map(monthOf))].sort().reverse(),
  );
  let month = $state<MonthKey>(app.month);
  let items = $state<LearnItem<Question>[] | null>(null);

  $effect(() => {
    const m = month;
    items = null;
    const dates = lastPlayed(app.progress, 31, (d) => monthOf(d) === m);
    void loadPlayedDays(app.progress, dates).then((days) => {
      if (m === month) items = learnedItems(days);
    });
  });
</script>

<div class="page" class:nav={months.length > 1}>
  <PageHeader title="Mon carnet" onback={() => app.go({ name: 'home' })} />
  {#if months.length > 1}
    <nav aria-label="Mois">
      {#each months as m (m)}
        <button class:on={m === month} onclick={() => (month = m)}>{monthLabel(m, false)}</button>
      {/each}
    </nav>
  {/if}
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div class="scroll" tabindex="0">
    <main>
      {#if items === null}
        <div class="center"><Coco emotion="thinking" theme={app.theme} size={100} /></div>
      {:else if items.length === 0}
        <div class="center">
          <Coco emotion="happy" theme={app.theme} size={110} />
          <p>Ton carnet se remplira à chaque quiz : photos, réponses et anecdotes.</p>
        </div>
      {:else}
        <p class="count">
          {items.length} choses apprises en {monthLabel(month, false).toLowerCase()}
        </p>
        {#each items as item (`${item.date}-${item.index}`)}
          <NoteCard {item} />
        {/each}
      {/if}
    </main>
  </div>
</div>

<style>
  .page {
    height: 100%;
    display: grid;
    grid-template-rows: auto 1fr;
  }
  .page.nav {
    grid-template-rows: auto auto 1fr;
  }
  nav {
    display: flex;
    gap: var(--sp-2);
    overflow-x: auto;
    padding: 0 var(--sp-4) var(--sp-2);
    scrollbar-width: none;
  }
  nav button {
    flex: none;
    border: 0;
    padding: var(--sp-2) var(--sp-3);
    border-radius: var(--radius-pill);
    background: color-mix(in srgb, var(--c-text) 7%, transparent);
    color: var(--c-text);
    font-weight: var(--fw-bold);
  }
  nav button.on {
    background: var(--c-accent);
    color: var(--c-accent-text);
  }
  main {
    display: grid;
    gap: var(--sp-3);
    padding: var(--sp-2) var(--sp-4) var(--sp-5);
    max-width: 560px;
    margin: 0 auto;
  }
  .center {
    display: grid;
    justify-items: center;
    gap: var(--sp-3);
    padding-top: 15vh;
    text-align: center;
    color: var(--c-text-soft);
  }
  .count {
    margin: 0;
    color: var(--c-text-soft);
    font-weight: var(--fw-bold);
  }
</style>
