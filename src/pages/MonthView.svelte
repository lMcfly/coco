<script lang="ts">
  import { app } from '../lib/app/app.svelte';
  import { bestStreakInMonth } from '../lib/core/archive';
  import { buildChests } from '../lib/core/chests';
  import { buildRoad, monthScore } from '../lib/core/road';
  import PageHeader from '../lib/ui/common/PageHeader.svelte';
  import Road from '../lib/ui/road/Road.svelte';
  import { monthLabel } from '../lib/ui/format';

  let { month }: { month: string } = $props();

  const road = $derived(buildRoad(month, app.today, app.progress.days));
  const chests = $derived(buildChests(month, road));
  const score = $derived(monthScore(road));
  const best = $derived(bestStreakInMonth(app.progress.days, month));
  const title = $derived(monthLabel(month));
</script>

<div class="page" data-theme={app.themeFor(month) ?? undefined}>
  <PageHeader {title} onback={() => app.go({ name: 'archive' })} />
  <p class="stats">{score.won}/{score.elapsed} pièces · meilleure série : {best}</p>
  <div class="road"><Road coins={road} {chests} theme={app.themeFor(month)} /></div>
</div>

<style>
  .page {
    height: 100%;
    display: grid;
    grid-template-rows: auto auto 1fr auto;
    background: var(--c-bg);
    color: var(--c-text);
  }
  .stats {
    margin: 0 var(--sp-4) var(--sp-2);
    color: var(--c-text-soft);
  }
  .road {
    min-height: 0;
  }
</style>
