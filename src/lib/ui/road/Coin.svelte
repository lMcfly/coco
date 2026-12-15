<script lang="ts">
  // Niveau de la route : pièce épaisse posée sur un socle (2.5D, même style que Coco).
  import type { Coin } from '../../core/road';
  import { haptic } from '../motion';
  import Burst from './Burst.svelte';
  import { coinLabel, metalOf, PALETTE } from './coin-look';
  import Pedestal from './Pedestal.svelte';

  let {
    coin,
    daysLeft = null,
    onclick,
    celebrate = false,
    bare = false,
  }: {
    coin: Coin;
    daysLeft?: number | null;
    onclick?: ((coin: Coin) => void) | undefined;
    celebrate?: boolean;
    /** Sans socle (écran de résultat). */
    bare?: boolean;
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
  aria-label={label}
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
      <text class="emboss" x="50" y="61.5">{coin.day}</text>
      <text x="50" y="60">{coin.day}</text>
      {#if cracked}
        <path class="crack" d="M32 26 L44 40 L37 50 L53 61 L47 76" />
      {/if}
      {#if coin.repaired}
        <path class="seam" d="M32 26 L44 40 L37 50 L53 61 L47 76" />
      {/if}
    </g>

    {#if coin.status === 'won' && !coin.repaired}
      <g class="emblem">
        <circle cx="82" cy="20" r="11" fill="#fff" />
        <path
          d="M82 12.5 l2.3 4.8 5.2 .7 -3.8 3.6 .9 5.2 -4.6 -2.5 -4.6 2.5 .9 -5.2 -3.8 -3.6 5.2 -.7 Z"
          fill="#f2a20c"
        />
      </g>
    {:else if coin.status === 'locked'}
      <g class="emblem">
        <circle cx="82" cy="20" r="10" fill="rgb(255 255 255 / 85%)" />
        <path
          d="M77.5 19 h9 v7 h-9 Z M79.5 19 v-2.5 a2.5 2.5 0 0 1 5 0 v2.5"
          fill="none"
          stroke="#6b6f7b"
          stroke-width="2"
          stroke-linejoin="round"
        />
      </g>
    {/if}
  </svg>
  {#if celebrate}<Burst />{/if}
  {#if coin.repairable && daysLeft !== null}
    <span class="badge">🔧 {daysLeft === 0 ? 'dernier jour' : `${daysLeft + 1} j`}</span>
  {/if}
</button>

<style>
  .coin {
    position: relative;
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
  .emboss {
    fill: rgb(255 255 255 / 55%);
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
  .emblem {
    filter: drop-shadow(0 2px 2px rgb(0 0 0 / 22%));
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
