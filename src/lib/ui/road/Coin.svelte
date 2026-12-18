<script lang="ts">
  // Niveau de la route : pièce épaisse posée sur un socle (2.5D, même style que Coco).
  import type { Coin } from '../../core/road';
  import { haptic } from '../motion';
  import Burst from './Burst.svelte';
  import { coinLabel, metalOf, PALETTE } from './coin-look';
  import Pedestal from './Pedestal.svelte';
  import Sparkles from './Sparkles.svelte';

  let {
    coin,
    daysLeft = null,
    onclick,
    celebrate = false,
    bare = false,
    gem = false,
    shiny = false,
  }: {
    coin: Coin;
    daysLeft?: number | null;
    onclick?: ((coin: Coin) => void) | undefined;
    celebrate?: boolean;
    /** Sans socle (écran de résultat). */
    bare?: boolean;
    /** Bonus du dimanche réussi : éclat de diamant. */
    gem?: boolean;
    /** Sans-faute (5/5) : pièce rare qui scintille. */
    shiny?: boolean;
  } = $props();

  const uid = $props.id();
  const metal = $derived(metalOf(coin));
  const c = $derived(PALETTE[metal]);
  const label = $derived(coinLabel(coin));
  const cracked = $derived(
    coin.status === 'failed' || coin.status === 'missed' || coin.status === 'lost',
  );
  const tappable = $derived(coin.status === 'today' || coin.repairable);

  function press() {
    if (!tappable) return;
    haptic();
    onclick?.(coin);
  }
</script>

<button
  class="coin {coin.status} {metal}"
  class:tappable
  class:celebrate
  class:bare
  aria-label={shiny ? `${label}, sans-faute` : label}
  aria-disabled={!tappable}
  onclick={press}
>
  <svg viewBox="0 0 100 112" aria-hidden="true">
    <defs>
      <radialGradient id="{uid}-face" cx="38%" cy="32%" r="75%">
        <stop offset="0" stop-color={c[0]} />
        <stop offset="0.45" stop-color={c[1]} />
        <stop offset="1" stop-color={c[2]} />
      </radialGradient>
      <linearGradient id="{uid}-rim" x1="0.2" y1="0" x2="0.8" y2="1">
        <stop offset="0" stop-color={c[0]} />
        <stop offset="0.5" stop-color={c[1]} />
        <stop offset="1" stop-color={c[4]} />
      </linearGradient>
      <!-- Relief du chiffre : reflet clair juste en dessous (un seul texte à lire). -->
      <filter id="{uid}-emb" x="-20%" y="-20%" width="140%" height="160%">
        <feDropShadow dx="0" dy="1.5" stdDeviation="0" flood-color="#fff" flood-opacity="0.55" />
      </filter>
      <clipPath id="{uid}-clip"><circle cx="50" cy="50" r="29" /></clipPath>
    </defs>

    {#if !bare}<Pedestal gold={metal === 'gold'} today={coin.status === 'today'} />{/if}

    <g class="token">
      <ellipse cx="50" cy="92" rx="24" ry="5" fill="rgb(0 0 0 / 22%)" />
      <circle cx="50" cy="56" r="37" fill={c[3]} />
      <circle cx="50" cy="50" r="37" fill="url(#{uid}-rim)" />
      <circle cx="50" cy="50" r="29.5" fill="url(#{uid}-face)" stroke={c[4]} stroke-width="2" />
      <circle
        cx="50"
        cy="50"
        r="27"
        fill="none"
        stroke="rgb(255 255 255 / 30%)"
        stroke-width="1.2"
      />
      <path class="spec" d="M22 38 A30 30 0 0 1 40 19" />
      {#if metal === 'gold'}
        <g clip-path="url(#{uid}-clip)">
          <rect class="shine" x="-30" y="0" width="14" height="100" />
        </g>
      {/if}
      <text x="50" y="60" filter="url(#{uid}-emb)">{coin.day}</text>
      {#if cracked}
        <path class="crack" d="M32 26 L44 40 L37 50 L53 61 L47 76" />
      {/if}
      {#if coin.repaired}
        <path class="seam" d="M32 26 L44 40 L37 50 L53 61 L47 76" />
      {/if}
    </g>
  </svg>
  {#if celebrate}<Burst />{/if}
  {#if shiny}<Sparkles />{/if}
  {#if gem}<span class="gem" aria-label="Bonus réussi">💎</span>{/if}
  {#if coin.repairable && daysLeft !== null}
    <span class="badge">🔧 {daysLeft === 0 ? 'dernier jour' : `${daysLeft + 1} j`}</span>
  {/if}
</button>

<style>
  .coin {
    position: relative;
    isolation: isolate;
    width: 78px;
    height: 88px;
    padding: 0;
    border: 0;
    background: none;
    cursor: default;
    transition: transform var(--dur-base) var(--ease-bounce);
  }
  .coin.today:not(.bare) {
    width: 96px;
    height: 108px;
  }
  .coin.tappable {
    cursor: pointer;
  }
  .coin.tappable:active {
    transform: scale(0.93);
  }
  .bare {
    height: 78px;
  }
  .bare svg {
    margin-top: -2px;
  }
  svg {
    width: 100%;
    height: 100%;
    overflow: visible;
  }

  .spec {
    fill: none;
    stroke: rgb(255 255 255 / 65%);
    stroke-width: 4;
    stroke-linecap: round;
  }
  .shine {
    fill: rgb(255 255 255 / 45%);
    transform: skewX(-20deg);
    animation: shine 4.5s var(--ease-in-out) infinite;
  }
  text {
    font: 800 25px var(--font-num);
    text-anchor: middle;
    fill: rgb(80 45 0 / 78%);
  }
  .silver text {
    fill: rgb(60 62 72 / 60%);
  }
  .bronze text {
    fill: rgb(70 40 10 / 70%);
  }
  .off,
  .lost {
    opacity: 0.5;
    filter: grayscale(0.6);
  }
  .locked {
    opacity: 0.92;
  }
  .crack {
    fill: none;
    stroke: #3e2a0e;
    stroke-width: 3.5;
    stroke-linejoin: round;
    opacity: 0.8;
  }
  .seam {
    fill: none;
    stroke: #fff1a8;
    stroke-width: 3;
    stroke-linejoin: round;
    filter: drop-shadow(0 0 3px #ffd84a);
  }
  .today .token {
    animation: bob 2.2s var(--ease-in-out) infinite;
  }
  .today svg {
    filter: drop-shadow(0 0 12px rgb(255 210 60 / 60%));
  }
  .failed.tappable .token,
  .missed.tappable .token {
    transform-box: fill-box;
    transform-origin: 50% 100%;
    animation: wiggle 3s var(--ease-in-out) infinite;
  }
  .badge {
    position: absolute;
    right: -14px;
    top: -2px;
    padding: 2px 8px;
    border-radius: var(--radius-pill);
    background: var(--c-accent);
    color: var(--c-accent-text);
    font-size: var(--fs-xs);
    font-weight: var(--fw-bold);
    white-space: nowrap;
    box-shadow: var(--shadow-sm);
  }
  .gem {
    position: absolute;
    left: -10px;
    top: -6px;
    font-size: 1.15rem;
    filter: drop-shadow(0 0 6px rgb(120 200 255 / 0.9));
    animation: twinkle 2.4s ease-in-out infinite;
  }
  @keyframes twinkle {
    50% {
      transform: scale(1.15) rotate(8deg);
    }
  }
  .celebrate .token {
    transform-box: fill-box;
    transform-origin: center;
    animation: spin var(--dur-slow) var(--ease-out) 300ms both;
  }

  @keyframes bob {
    50% {
      transform: translateY(-5px);
    }
  }

  @keyframes shine {
    0%,
    70% {
      transform: skewX(-20deg) translateX(0);
    }
    100% {
      transform: skewX(-20deg) translateX(130px);
    }
  }
  @keyframes wiggle {
    0%,
    88%,
    100% {
      transform: rotate(0);
    }
    92% {
      transform: rotate(-6deg);
    }
    96% {
      transform: rotate(6deg);
    }
  }
  @keyframes spin {
    from {
      transform: perspective(200px) rotateY(0) scale(1.3);
    }
    to {
      transform: perspective(200px) rotateY(360deg) scale(1);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .token,
    .shine {
      animation: none !important;
    }
  }
</style>
