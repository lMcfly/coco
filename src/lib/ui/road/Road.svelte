<script module lang="ts">
  /** Position de la route par mois, le temps de la visite (retour sans saut). */
  // Simple mémoire (rien à afficher quand elle change) : une Map normale suffit.
  // eslint-disable-next-line svelte/prefer-svelte-reactivity
  const remembered = new Map<string, number>();
</script>

<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { Chest as ChestData } from '../../core/chests';
  import type { Coin as CoinData } from '../../core/road';
  import type { ThemeId } from '../../core/themes';
  import Chest from './Chest.svelte';
  import Coin from './Coin.svelte';
  import Decor from './Decor.svelte';
  import Season from './Season.svelte';
  import { seasonOf } from '../../core/themes';
  import { monthOf } from '../../core/dates';
  import RoadPath from './RoadPath.svelte';
  import RoadMarker from './RoadMarker.svelte';
  import { DUR, ms } from '../motion';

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
    gems,
    shinies,
    onCoin,
    celebrate = null,
    openingChest = null,
  }: {
    coins: readonly CoinData[];
    chests: readonly ChestData[];
    theme: ThemeId | null;
    markerDate?: string | null;
    marker?: Snippet;
    daysLeft?: (coin: CoinData) => number | null;
    gems?: (coin: CoinData) => boolean;
    shinies?: (coin: CoinData) => boolean;
    onCoin?: (coin: CoinData) => void;
    /** Pièce qui vient d'être gagnée : pirouette + éclats. */
    celebrate?: string | null;
    /** Coffre qui vient d'être gagné : il s'ouvre sous les yeux du joueur. */
    openingChest?: string | null;
  } = $props();

  const SPACING = 112;
  const PAD_TOP = 190;
  const PAD_BOTTOM = 130;

  let width = $state(360);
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
  /** Étincelles entre les pièces atteintes, en quinconce de part et d'autre du pavé. */
  const sparks = $derived(
    points.slice(0, Math.max(0, reached)).flatMap((p, j) => {
      const q = points[j + 1]!;
      return j % 3 === 0 ? [{ x: (p.x + q.x) / 2 + (j % 2 ? 11 : -11), y: (p.y + q.y) / 2 }] : [];
    }),
  );
  /** Places du décor : entre deux pièces, du côté libre de la route (pas sous un coffre). */
  const decorSpots = $derived(
    points.flatMap((p, i) => {
      const q = points[i + 1];
      if (!q || i % 3 !== 1 || (i + 1) % 7 === 0) return []; // sobre : 1 objet / 3 pièces
      const roadX = (p.x + q.x) / 2;
      const jitter = (((i * 37) % 5) - 2) * 7; // décalage régulier mais irrégulier à l'œil
      const x = (roadX > width / 2 ? width * 0.15 : width * 0.85) + jitter;
      return [{ x, y: (p.y + q.y) / 2 + (((i * 53) % 3) - 1) * 10, k: i }];
    }),
  );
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
  // Pièce du jour gagnée : Coco part de la pièce d'hier et marche jusqu'à celle du jour.
  const walkFrom = $derived.by(() => {
    const i = coins.findIndex((c) => c.date === markerDate);
    return celebrate && celebrate === markerDate && i > 0 ? points[i - 1] : undefined;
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

  // À l'arrivée sur la route : on part un peu plus bas et on remonte en douceur
  // jusqu'à la pièce du jour (instantané si mouvement réduit). En revenant d'un autre
  // écran, la route reprend exactement là où on l'avait laissée (pas de saut).
  let arrived = false;
  const roadKey = $derived(coins[0]?.date.slice(0, 7) ?? '');
  $effect(() => {
    const el = scroller;
    const target = markerPoint ?? points[0];
    if (!el || !target || arrived) return;
    arrived = true;
    const saved = remembered.get(roadKey);
    if (saved !== undefined && !celebrate) return el.scrollTo({ top: saved, behavior: 'instant' });
    const top = target.y - el.clientHeight * 0.55;
    const glide = ms(DUR.slow) > 0;
    el.scrollTo({ top: glide ? top + 320 : top, behavior: 'instant' });
    if (glide) requestAnimationFrame(() => el.scrollTo({ top, behavior: 'smooth' }));
  });

  let frame = 0;
  function onScroll() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      scroll = scroller?.scrollTop ?? 0;
      if (arrived) remembered.set(roadKey, scroll);
    });
  }
</script>

<div class="scroll road" bind:this={scroller} bind:clientWidth={width} onscroll={onScroll}>
  <div class="track" style:height="{height}px">
    {#if theme}<Decor {theme} {height} {scroll} spots={decorSpots} />{/if}

    <RoadPath d={roadPath} lit={litPath} {sparks} {width} {height} />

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
        <Chest chest={spot.chest} opening={spot.chest.id === openingChest} />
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
            gem={gems?.(coin) ?? false}
            shiny={shinies?.(coin) ?? false}
            onclick={onCoin}
            celebrate={coin.date === celebrate}
          />
        </li>
      {/each}
    </ol>

    {#if markerPoint && marker}
      <RoadMarker point={markerPoint} from={walkFrom} left={markerOnLeft}>
        {@render marker()}
      </RoadMarker>
    {/if}
  </div>
</div>
{#if coins[0]}<Season season={seasonOf(monthOf(coins[0].date))} />{/if}

<style>
  .road {
    position: relative;
    scroll-behavior: smooth;
  }
  .track {
    position: relative;
    overflow: hidden;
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
    .coin-spot,
    .flag {
      animation: none;
    }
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
</style>
