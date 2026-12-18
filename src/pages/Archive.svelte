<script lang="ts">
  import { app } from '../lib/app/app.svelte';
  import { archivedMonths } from '../lib/core/archive';
  import { buildRoad, monthScore } from '../lib/core/road';
  import { THEME_NAMES } from '../lib/core/themes';
  import ActionBar from '../lib/ui/common/ActionBar.svelte';
  import PageHeader from '../lib/ui/common/PageHeader.svelte';
  import Coco from '../lib/ui/coco/Coco.svelte';
  import { monthLabel } from '../lib/ui/format';

  const months = $derived(
    archivedMonths(app.progress.days, app.month).map((month) => ({
      month,
      score: monthScore(buildRoad(month, app.today, app.progress.days)),
      theme: app.themeFor(month),
    })),
  );
</script>

<div class="page">
  <PageHeader title="Mes routes" />
  <div class="scroll">
    <main>
      {#if months.length === 0}
        <div class="empty">
          <Coco emotion="thinking" size={110} />
          <p>Pas encore de mois terminé. Ta première route sera archivée ici !</p>
        </div>
      {:else}
        <ul>
          {#each months as m (m.month)}
            <li>
              <button onclick={() => app.go({ name: 'month', month: m.month })}>
                <span class="name">{monthLabel(m.month)}</span>
                <span class="theme">{m.theme ? THEME_NAMES[m.theme] : ''}</span>
                <span class="score">{m.score.won}/{m.score.elapsed}</span>
              </button>
            </li>
          {/each}
        </ul>
      {/if}
    </main>
  </div>
  <ActionBar onback={() => app.go({ name: 'home' })} />
</div>

<style>
  .page {
    height: 100%;
    display: grid;
    grid-template-rows: auto 1fr auto;
  }
  main {
    padding: 0 var(--sp-4) var(--sp-6);
    max-width: 560px;
    margin: 0 auto;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--sp-2);
  }
  button {
    width: 100%;
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    gap: 0 var(--sp-3);
    padding: var(--sp-3) var(--sp-4);
    border: 0;
    border-radius: var(--radius-lg);
    background: var(--c-surface);
    color: var(--c-text);
    text-align: left;
    box-shadow: var(--shadow-sm);
  }
  .name {
    font-weight: var(--fw-bold);
  }
  .theme {
    grid-row: 2;
    color: var(--c-text-soft);
    font-size: var(--fs-sm);
  }
  .score {
    grid-row: span 2;
    font-weight: var(--fw-bold);
    font-size: var(--fs-lg);
  }
  .empty {
    display: grid;
    justify-items: center;
    gap: var(--sp-3);
    padding-top: var(--sp-6);
    text-align: center;
    color: var(--c-text-soft);
  }
</style>
