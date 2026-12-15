<script lang="ts">
  import { onMount } from 'svelte';
  import { app } from '../lib/app/app.svelte';
  import { bestStreakInMonth } from '../lib/core/archive';
  import { buildChests } from '../lib/core/chests';
  import { buildRoad, monthScore } from '../lib/core/road';
  import { THEME_NAMES } from '../lib/core/themes';
  import { markRecapSeen } from '../lib/storage/progress';
  import Bubble from '../lib/ui/common/Bubble.svelte';
  import Button from '../lib/ui/common/Button.svelte';
  import Confetti from '../lib/ui/common/Confetti.svelte';
  import Coco from '../lib/ui/coco/Coco.svelte';
  import { monthLabel } from '../lib/ui/format';

  let { month }: { month: string } = $props();

  const road = $derived(buildRoad(month, app.today, app.progress.days));
  const score = $derived(monthScore(road));
  const chestsOpen = $derived(buildChests(month, road).filter((c) => c.status === 'open').length);
  const best = $derived(bestStreakInMonth(app.progress.days, month));
  const ratio = $derived(score.elapsed ? score.won / score.elapsed : 0);
  const monthName = $derived(monthLabel(month, false));
  const line = $derived(
    ratio >= 0.8
      ? `Un mois de ${monthName.toLowerCase()} en or massif. Je suis fier de toi (et un peu de moi).`
      : ratio >= 0.5
        ? `Beau mois de ${monthName.toLowerCase()} ! On vise encore plus haut ?`
        : `${monthName} était un peu cabossé. Mais tqt, nouveau mois, nouvelle route !`,
  );

  onMount(() => app.update((p) => markRecapSeen(p, month)));
</script>

{#if ratio >= 0.5}<Confetti />{/if}

<div class="scroll">
  <main>
    <h1>Récap de {monthName}</h1>
    <Bubble text={line} />
    <Coco emotion={ratio >= 0.5 ? 'very-happy' : 'happy'} theme={app.themeFor(month)} size={150} />
    <dl>
      <div>
        <dt>Pièces gagnées</dt>
        <dd>{score.won}/{score.elapsed}</dd>
      </div>
      <div>
        <dt>Meilleure série</dt>
        <dd>{best} j</dd>
      </div>
      <div>
        <dt>Coffres ouverts</dt>
        <dd>{chestsOpen}</dd>
      </div>
    </dl>
    <p class="next">
      Ce mois-ci : <strong>
        {app.theme ? THEME_NAMES[app.theme] : 'surprise (tirage au sort)'}
      </strong>
    </p>
    <Button size="lg" onclick={() => app.go({ name: 'home' })}>Nouvelle route !</Button>
  </main>
</div>

<style>
  main {
    min-height: 100%;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: var(--sp-4);
    padding: var(--sp-5) var(--sp-4);
    text-align: center;
  }
  h1 {
    margin: 0;
    font-size: var(--fs-xl);
  }
  dl {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: var(--sp-2);
    margin: 0;
    width: 100%;
    max-width: 420px;
  }
  dl div {
    padding: var(--sp-3) var(--sp-2);
    border-radius: var(--radius-md);
    background: var(--c-surface);
    box-shadow: var(--shadow-sm);
  }
  dt {
    color: var(--c-text-soft);
    font-size: var(--fs-xs);
  }
  dd {
    margin: 0;
    font-size: var(--fs-xl);
    font-weight: var(--fw-bold);
  }
  .next {
    margin: 0;
  }
</style>
