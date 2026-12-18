<script lang="ts">
  // Résultat : « Tu passes devant Max ! » — les deux noms échangent leur place.
  import { app } from '../../app/app.svelte';
  import { overtaken, rankCardOf, ranking, type RankPeriod } from '../../core/ranking';
  import { loadFriends } from '../learn/friends';

  let { date }: { date: string } = $props();

  const passed = $derived.by(() => {
    const name = app.progress.player?.name;
    if (!name) return null;
    const friends = loadFriends();
    const earlier = Object.fromEntries(
      Object.entries(app.progress.days).filter(([d]) => d !== date),
    );
    for (const period of ['month', 'week'] as RankPeriod[]) {
      const before = ranking(rankCardOf(name, earlier, app.today), friends, period);
      const after = ranking(rankCardOf(name, app.progress.days, app.today), friends, period);
      const names = overtaken(before, after);
      if (names.length) return { name, names, period };
    }
    return null;
  });
</script>

{#if passed}
  <div class="overtake" role="status">
    <p>
      🚀 Tu passes devant <strong>{passed.names.join(' et ')}</strong>
      {passed.period === 'month' ? 'ce mois-ci\u00a0!' : 'cette semaine\u00a0!'}
    </p>
    <ol aria-hidden="true">
      <li class="me">{passed.name}</li>
      <li class="other">{passed.names[0]}</li>
    </ol>
  </div>
{/if}

<style>
  .overtake {
    display: grid;
    gap: var(--sp-2);
    justify-items: center;
    padding: var(--sp-3) var(--sp-4);
    border-radius: var(--radius-lg);
    background: var(--c-surface);
    box-shadow: var(--shadow-md);
    animation: rise 400ms var(--ease-out) 1s both;
  }
  p {
    margin: 0;
  }
  ol {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 6px;
    width: 200px;
  }
  li {
    padding: 6px var(--sp-3);
    border-radius: var(--radius-pill);
    font-weight: var(--fw-bold);
    font-size: var(--fs-sm);
  }
  /* Je pars 2e et je monte ; l'ami descend. */
  .me {
    background: var(--c-accent);
    color: var(--c-accent-text);
    animation: up 400ms var(--ease-out) 1.5s both;
  }
  .other {
    background: color-mix(in srgb, var(--c-text) 8%, transparent);
    animation: down 400ms var(--ease-out) 1.5s both;
  }
  @keyframes up {
    from {
      transform: translateY(calc(100% + 6px)) scale(0.95);
    }
    60% {
      transform: translateY(-4px) scale(1.06);
    }
  }
  @keyframes down {
    from {
      transform: translateY(calc(-100% - 6px));
    }
  }
  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(16px) scale(0.9);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .overtake,
    .me,
    .other {
      animation: none;
    }
  }
</style>
