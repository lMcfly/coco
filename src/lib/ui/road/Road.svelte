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
    celebrate = null,
  }: {
    coins: readonly CoinData[];
    chests: readonly ChestData[];
    theme: ThemeId | null;
    markerDate?: string | null;
    marker?: Snippet;
    daysLeft?: (coin: CoinData) => number | null;
    onCoin?: (coin: CoinData) => void;
    /** Pièce qui vient d'être gagnée : pirouette + éclats. */
    celebrate?: string | null;
  } = $props();

  const uid = $props.id();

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
  /** Dernière pièce atteinte : la route est dorée jusque-là (chemin parcouru). */
  const reached = $derived(coins.filter((c) => c.status !== 'locked').length - 1);
  const litPath = $derived(reached > 0 ? smoothPath(points.slice(0, reached + 1)) : '');
  const focus = $derived(
    Math.max(
      0,
      coins.findIndex((c) => c.date === markerDate),
    ),
  );
  const finish = $derived(points.at(-1));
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
      <defs>
        <linearGradient
          id="{uid}-lit"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1={height}
          x2="0"
          y2="0"
        >
          <stop offset="0" stop-color="#ffe680" />
          <stop offset="1" stop-color="#f0a81c" />
        </linearGradient>
      </defs>
      <path class="edge" d={roadPath} />
      <path class="band" d={roadPath} />
      <path class="dash" d={roadPath} />
      {#if litPath}
        <path class="glow" d={litPath} />
        <path class="lit" d={litPath} pathLength="1" stroke="url(#{uid}-lit)" />
      {/if}
    </svg>

    {#if finish}
      <div
        class="spot finish"
        style:left="{finish.x}px"
        style:top="{finish.y - 86}px"
        aria-hidden="true"
      >
        <svg viewBox="0 0 64 70">
          <ellipse cx="22" cy="66" rx="12" ry="3" fill="rgb(0 0 0 / 18%)" />
          <rect x="19" y="8" width="4" height="58" rx="2" fill="#8a6a3a" />
          <path class="flag" d="M23 10 C34 6 44 14 58 9 L56 34 C44 39 34 31 23 35 Z" />
          <path
            d="M23 10 C34 6 44 14 58 9 L57 20 C44 25 34 17 23 22 Z"
            fill="rgb(255 255 255 / 22%)"
          />
          <circle cx="21" cy="7" r="4" fill="#ffd84a" />
        </svg>
        <span>Arrivée</span>
      </div>
    {/if}

    {#each chestSpots as spot (spot.chest.id)}
      <div class="spot chest" style:left="{spot.x}px" style:top="{spot.y}px">
        <Chest chest={spot.chest} />
      </div>
    {/each}

    <ol class="coins">
      {#each coins as coin, i (coin.date)}
        <li
          class="spot coin-spot"
          class:ahead={coin.status === 'locked'}
          style:left="{points[i]?.x}px"
          style:top="{points[i]?.y}px"
          style:--d={Math.min(Math.abs(i - focus), 7)}
        >
          <Coin
            {coin}
            daysLeft={daysLeft?.(coin) ?? null}
            onclick={onCoin}
            celebrate={coin.date === celebrate}
          />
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
  .edge {
    fill: none;
    stroke: color-mix(in srgb, var(--c-decor-soft) 70%, #000 22%);
    stroke-width: 40;
    stroke-linecap: round;
    translate: 0 5px;
  }
  .band {
    fill: none;
    stroke: var(--c-decor-soft);
    stroke-width: 34;
    stroke-linecap: round;
  }
  .glow {
    fill: none;
    stroke: rgb(255 214 80 / 30%);
    stroke-width: 22;
    stroke-linecap: round;
    filter: blur(6px);
  }
  .lit {
    fill: none;
    stroke-width: 8;
    stroke-linecap: round;
    stroke-dasharray: 1;
    animation: draw var(--dur-slow) var(--ease-out) 120ms both;
  }
  /* Les pièces apparaissent en cascade autour de celle du jour (premier affichage). */
  .coin-spot {
    animation: pop-in var(--dur-slow) var(--ease-bounce) both;
    animation-delay: calc(var(--d) * 45ms);
  }
  .ahead {
    opacity: 0.85;
    scale: 0.88;
  }
  .finish {
    z-index: 1;
    display: grid;
    justify-items: center;
    translate: -32% -50%;
  }
  .finish svg {
    width: 64px;
    height: 70px;
  }
  .flag {
    fill: var(--c-accent);
    transform-origin: 23px 22px;
    animation: wave 2.4s var(--ease-in-out) infinite;
  }
  .finish span {
    margin-top: -4px;
    padding: 1px 8px;
    border-radius: var(--radius-pill);
    background: var(--surface-raised);
    box-shadow: 0 0 0 1px var(--c-hairline);
    color: var(--c-text-soft);
    font-size: var(--fs-xs);
    font-weight: var(--fw-bold);
  }
  @keyframes draw {
    from {
      stroke-dashoffset: 1;
    }
    to {
      stroke-dashoffset: 0;
    }
  }
  @keyframes pop-in {
    from {
      opacity: 0;
      transform: scale(0.6);
    }
  }
  @keyframes wave {
    50% {
      transform: skewY(-4deg) scaleX(0.94);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .lit,
    .coin-spot,
    .flag {
      animation: none;
    }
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
