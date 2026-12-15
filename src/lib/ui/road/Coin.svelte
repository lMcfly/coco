<script lang="ts">
  import type { Coin } from '../../core/road';
  import { haptic } from '../motion';

  let {
    coin,
    daysLeft = null,
    onclick,
    celebrate = false,
  }: {
    coin: Coin;
    daysLeft?: number | null;
    onclick?: ((coin: Coin) => void) | undefined;
    celebrate?: boolean;
  } = $props();

  const uid = $props.id();
  const gold = $derived(coin.status === 'won' || coin.status === 'today');
  const cracked = $derived(
    coin.status === 'failed' || coin.status === 'missed' || coin.status === 'lost',
  );
  const grey = $derived(
    coin.status === 'locked' || coin.status === 'lost' || coin.status === 'off',
  );
  const tappable = $derived(coin.status === 'today' || coin.repairable);

  const LABELS = {
    locked: 'à venir',
    today: 'pièce du jour',
    won: 'gagnée',
    failed: 'fissurée',
    missed: 'fissurée (manquée)',
    lost: 'perdue',
    off: 'avant ton arrivée',
  } as const;
  const label = $derived(
    `${coin.day} : ${LABELS[coin.status]}${coin.repaired ? ', réparée' : ''}` +
      (coin.repairable ? ', touche pour réparer' : ''),
  );

  function press() {
    if (!tappable) return;
    haptic();
    onclick?.(coin);
  }
</script>

<button
  class="coin {coin.status}"
  class:tappable
  class:celebrate
  aria-label={label}
  aria-disabled={!tappable}
  onclick={press}
>
  <svg viewBox="0 0 100 106" aria-hidden="true">
    <defs>
      <radialGradient id="{uid}-f" cx="36%" cy="30%" r="80%">
        {#if gold}
          <stop offset="0" stop-color="#fff6c4" />
          <stop offset="0.35" stop-color="#ffd84a" />
          <stop offset="1" stop-color="#d48a0c" />
        {:else if grey}
          <stop offset="0" stop-color="#f1efea" />
          <stop offset="1" stop-color="#a9a59c" />
        {:else}
          <stop offset="0" stop-color="#f4e2b8" />
          <stop offset="1" stop-color="#b38a45" />
        {/if}
      </radialGradient>
      <linearGradient id="{uid}-b" x1="0.15" y1="0.1" x2="0.85" y2="0.95">
        <stop offset="0" stop-color={gold ? '#ffeb9c' : grey ? '#ffffff' : '#f0dcae'} />
        <stop offset="1" stop-color={gold ? '#9a5a08' : grey ? '#86827a' : '#7d5c28'} />
      </linearGradient>
    </defs>
    <ellipse class="shadow" cx="52" cy="98" rx="34" ry="6" />
    <circle cx="53" cy="54" r="42" fill={gold ? '#8a5206' : grey ? '#77736b' : '#6e5226'} />
    <circle cx="50" cy="50" r="42" fill="url(#{uid}-b)" />
    <circle cx="50" cy="50" r="34" fill="url(#{uid}-f)" />
    <circle class="ring" cx="50" cy="50" r="29" />
    <text x="50" y="60">{coin.day}</text>
    {#if cracked}
      <path class="crack" d="M30 22 L44 40 L36 52 L54 64 L48 80" />
    {/if}
    {#if coin.repaired}
      <path class="seam" d="M30 22 L44 40 L36 52 L54 64 L48 80" />
    {/if}
    {#if coin.status === 'won' && !coin.repaired}
      <path class="star" d="M74 18 l3 6 6 1 -4.5 4 1 6 -5.5 -3 -5.5 3 1 -6 -4.5 -4 6 -1 Z" />
    {/if}
    {#if coin.status === 'locked'}
      <path class="lock" d="M44 78 h12 v9 h-12 Z M46.5 78 v-3 a3.5 3.5 0 0 1 7 0 v3" />
    {/if}
  </svg>
  {#if celebrate}
    <span class="burst" aria-hidden="true">
      {#each { length: 10 }, k (k)}<i style:--a="{k * 36}deg"></i>{/each}
    </span>
  {/if}
  {#if coin.repairable && daysLeft !== null}
    <span class="badge">{daysLeft === 0 ? 'dernier jour' : `${daysLeft + 1} j`}</span>
  {/if}
</button>

<style>
  .coin {
    position: relative;
    width: 72px;
    height: 76px;
    padding: 0;
    border: 0;
    background: none;
    cursor: default;
    transition: transform var(--dur-base) var(--ease-bounce);
  }
  .coin.tappable {
    cursor: pointer;
  }
  .coin.tappable:active {
    transform: scale(0.92);
  }
  svg {
    width: 100%;
    height: 100%;
    overflow: visible;
  }
  .shadow {
    fill: rgb(60 40 10 / 18%);
  }
  .ring {
    fill: none;
    stroke: rgb(120 70 0 / 35%);
    stroke-width: 1.5;
    stroke-dasharray: 0.5 4;
    stroke-linecap: round;
  }
  text {
    font: 800 26px var(--font-num);
    text-anchor: middle;
    fill: rgb(90 50 0 / 75%);
  }
  .off {
    opacity: 0.45;
  }
  .locked text,
  .off text,
  .lost text {
    fill: rgb(60 60 60 / 55%);
  }
  .crack {
    fill: none;
    stroke: #4a3412;
    stroke-width: 3.5;
    stroke-linejoin: round;
    opacity: 0.75;
  }
  .seam {
    fill: none;
    stroke: #fff1a8;
    stroke-width: 3;
    stroke-linejoin: round;
    filter: drop-shadow(0 0 3px #ffd84a);
  }
  .star {
    fill: #fff;
    opacity: 0.9;
  }
  .lock {
    fill: none;
    stroke: rgb(60 60 60 / 45%);
    stroke-width: 2.5;
  }
  .today {
    animation: pulse 1.8s var(--ease-in-out) infinite;
  }
  .today svg {
    filter: drop-shadow(0 0 10px rgb(255 210 60 / 75%));
  }
  .failed.tappable,
  .missed.tappable {
    animation: wiggle 3s var(--ease-in-out) infinite;
  }
  .badge {
    position: absolute;
    right: -10px;
    top: -4px;
    padding: 1px 7px;
    border-radius: var(--radius-pill);
    background: var(--c-accent);
    color: var(--c-accent-text);
    font-size: var(--fs-xs);
    font-weight: var(--fw-bold);
    white-space: nowrap;
    box-shadow: var(--shadow-sm);
  }
  .celebrate svg {
    animation: spin var(--dur-slow) var(--ease-out) 300ms both;
  }
  .burst {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  .burst i {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 7px;
    height: 7px;
    margin: -3.5px;
    border-radius: 50%;
    background: #ffd84a;
    box-shadow: 0 0 6px #ffe680;
    opacity: 0;
    animation: burst var(--dur-slow) var(--ease-out) 500ms both;
  }
  .burst i:nth-child(even) {
    width: 5px;
    height: 5px;
    background: #fff;
  }
  @keyframes spin {
    from {
      transform: perspective(200px) rotateY(0) scale(1.3);
    }
    to {
      transform: perspective(200px) rotateY(360deg) scale(1);
    }
  }
  @keyframes burst {
    0% {
      opacity: 1;
      transform: rotate(var(--a)) translateY(0);
    }
    100% {
      opacity: 0;
      transform: rotate(var(--a)) translateY(-58px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .celebrate svg {
      animation: none;
    }
    .burst {
      display: none;
    }
  }
  @keyframes pulse {
    50% {
      transform: scale(1.08);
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
</style>
