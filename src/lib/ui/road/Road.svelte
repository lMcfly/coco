<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { Chest as ChestData } from '../../core/chests';
  import type { Coin as CoinData } from '../../core/road';
  import type { ThemeId } from '../../core/themes';
  import Chest from './Chest.svelte';
  import Coin from './Coin.svelte';
  import Decor from './Decor.svelte';

  /**
   * Route verticale en zigzag : le jour 1 en bas, on monte au fil du mois.
   * `marker` (Coco + bulle) est posé au-dessus de la pièce `markerDate`.
   */
  let {
    coins,
    chests,
    theme,
    markerDate = null,
    marker,
    daysLeft,
    onCoin,
  }: {
    coins: readonly CoinData[];
    chests: readonly ChestData[];
    theme: ThemeId | null;
    markerDate?: string | null;
    marker?: Snippet;
    daysLeft?: (coin: CoinData) => number | null;
    onCoin?: (coin: CoinData) => void;
  } = $props();

  const SPACING = 112;
  const PAD_TOP = 190;
  const PAD_BOTTOM = 130;

  let width = $state(360);
  let viewport = $state(600);
  let scroll = $state(0);
  let scroller: HTMLDivElement | undefined = $state();

  const height = $derived(PAD_TOP + PAD_BOTTOM + (coins.length - 1) * SPACING);
  const amp = $derived(Math.min(width * 0.26, 120));
  const points = $derived(
    coins.map((_, i) => ({
      x: width / 2 + amp * Math.sin(i * 0.8),
      y: PAD_TOP + (coins.length - 1 - i) * SPACING,
    })),
  );
  const roadPath = $derived(smoothPath(points));
  const chestSpots = $derived(
    chests.map((chest) => {
      const a = points[chest.afterDay - 1]!;
      const b = points[chest.afterDay] ?? { x: a.x, y: a.y - SPACING };
      const side = a.x < width / 2 ? 1 : -1;
      return { chest, x: width / 2 + side * (amp + 34), y: (a.y + b.y) / 2 };
    }),
  );
  const markerPoint = $derived.by(() => {
    const i = coins.findIndex((c) => c.date === markerDate);
    return i >= 0 ? points[i] : undefined;
  });
  /** Coco se pose à côté de sa pièce, du côté où il y a le plus de place. */
  const markerOnLeft = $derived((markerPoint?.x ?? 0) > width / 2);

  function smoothPath(pts: { x: number; y: number }[]): string {
    if (pts.length === 0) return '';
    let d = `M${pts[0]!.x} ${pts[0]!.y}`;
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1]!;
      const q = pts[i]!;
      const my = (p.y + q.y) / 2;
      d += ` C${p.x} ${my} ${q.x} ${my} ${q.x} ${q.y}`;
    }
    return d;
  }

  // Au premier affichage : centrer la pièce du jour (ou la dernière pièce jouable).
  $effect(() => {
    if (!scroller) return;
    const target = markerPoint ?? points[0];
    if (target) scroller.scrollTop = target.y - viewport * 0.55;
  });

  let frame = 0;
  function onScroll() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => (scroll = scroller?.scrollTop ?? 0));
  }
</script>

<div
  class="scroll road"
  bind:this={scroller}
  bind:clientWidth={width}
  bind:clientHeight={viewport}
  onscroll={onScroll}
>
  <div class="track" style:height="{height}px">
    {#if theme}<Decor {theme} {height} {scroll} />{/if}

    <svg class="path" {width} {height} aria-hidden="true">
      <path class="band" d={roadPath} />
      <path class="dash" d={roadPath} />
    </svg>

    {#each chestSpots as spot (spot.chest.id)}
      <div class="spot chest" style:left="{spot.x}px" style:top="{spot.y}px">
        <Chest chest={spot.chest} />
      </div>
    {/each}

    <ol class="coins">
      {#each coins as coin, i (coin.date)}
        <li class="spot" style:left="{points[i]?.x}px" style:top="{points[i]?.y}px">
          <Coin {coin} daysLeft={daysLeft?.(coin) ?? null} onclick={onCoin} />
        </li>
      {/each}
    </ol>

    {#if markerPoint && marker}
      <div
        class="marker"
        class:left={markerOnLeft}
        style:left="{markerPoint.x}px"
        style:top="{markerPoint.y}px"
      >
        {@render marker()}
      </div>
    {/if}
  </div>
</div>

<style>
  .road {
    position: relative;
    scroll-behavior: smooth;
  }
  .track {
    position: relative;
    overflow: hidden;
  }
  .path {
    position: absolute;
    inset: 0;
  }
  .band {
    fill: none;
    stroke: var(--c-decor-soft);
    stroke-width: 30;
    stroke-linecap: round;
  }
  .dash {
    fill: none;
    stroke: var(--c-surface);
    stroke-width: 4;
    stroke-dasharray: 2 14;
    stroke-linecap: round;
    opacity: 0.9;
  }
  .coins {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .spot {
    position: absolute;
    translate: -50% -50%;
  }
  .marker {
    position: absolute;
    translate: 30px -60%;
    pointer-events: none;
    z-index: 2;
  }
  .marker.left {
    translate: calc(-100% - 30px) -60%;
  }
</style>
