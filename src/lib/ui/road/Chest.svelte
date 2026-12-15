<script lang="ts">
  // Coffre de la semaine (2.5D) : fermé, ouvert (rayons + pièces) ou perdu.
  // `opening` : il vient d'être gagné → le couvercle saute et le trésor jaillit.
  import type { Chest } from '../../core/chests';
  import { CHEST_COINS_NEEDED } from '../../core/chests';

  let { chest, opening = false }: { chest: Chest; opening?: boolean } = $props();
  const uid = $props.id();
  const open = $derived(chest.status === 'open');
  const label = $derived(
    open
      ? `Coffre de la semaine ${chest.week} ouvert`
      : chest.status === 'lost'
        ? `Coffre de la semaine ${chest.week} resté fermé`
        : `Coffre de la semaine ${chest.week} : ${chest.won} pièces sur ${CHEST_COINS_NEEDED}`,
  );
</script>

<div class="chest {chest.status}" class:opening role="img" aria-label={label}>
  <svg viewBox="0 0 100 96" aria-hidden="true">
    <defs>
      <linearGradient id="{uid}-wood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#d48b3c" />
        <stop offset="1" stop-color="#8e4d17" />
      </linearGradient>
      <linearGradient id="{uid}-lid" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#e9a456" />
        <stop offset="1" stop-color="#a95e1f" />
      </linearGradient>
      <linearGradient id="{uid}-gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#fff1a6" />
        <stop offset="0.5" stop-color="#f5c02e" />
        <stop offset="1" stop-color="#b9780c" />
      </linearGradient>
      <radialGradient id="{uid}-glow">
        <stop offset="0" stop-color="#fff6c4" />
        <stop offset="1" stop-color="#ffd23f" stop-opacity="0" />
      </radialGradient>
    </defs>

    {#if open}
      <g class="rays">
        {#each { length: 8 }, k (k)}
          <path
            d="M44 44 L40 -8 L48 -8 Z"
            fill="#ffe680"
            opacity="0.55"
            transform="rotate({k * 45} 44 44)"
          />
        {/each}
      </g>
      <circle class="aura" cx="44" cy="44" r="34" fill="url(#{uid}-glow)" />
    {/if}

    <ellipse cx="50" cy="88" rx="40" ry="6" fill="rgb(0 0 0 / 22%)" />
    <path d="M76 48 L88 41 V77 L76 86 Z" fill="#6b3610" />
    <rect x="12" y="48" width="64" height="38" rx="4" fill="url(#{uid}-wood)" />
    <path d="M12 60 H76 M12 72 H76" stroke="#7a4012" stroke-width="1.5" opacity="0.5" />
    <rect x="20" y="48" width="6" height="38" fill="url(#{uid}-gold)" />
    <rect x="62" y="48" width="6" height="38" fill="url(#{uid}-gold)" />
    <path d="M78 47 L82 44.5 V81 L78 84 Z" fill="#c48a16" />

    {#if open}
      <g class="loot">
        <ellipse cx="44" cy="49" rx="30" ry="5" fill="#3d1d06" />
        <circle cx="32" cy="44" r="7" fill="url(#{uid}-gold)" stroke="#a8690b" />
        <circle cx="46" cy="40" r="8" fill="url(#{uid}-gold)" stroke="#a8690b" />
        <circle cx="58" cy="45" r="6.5" fill="url(#{uid}-gold)" stroke="#a8690b" />
        <path
          d="M44 34 l1.2 2.6 2.8 .4 -2 2 .5 2.8 -2.5 -1.4 -2.5 1.4 .5 -2.8 -2 -2 2.8 -.4 Z"
          fill="#fff"
        />
      </g>
    {/if}

    <g class="lid">
      <path d="M76 50 V40 Q76 28 88 24 V43 Z" fill="#7a3f12" />
      <path d="M12 50 V40 Q12 22 44 22 Q76 22 76 40 V50 Z" fill="url(#{uid}-lid)" />
      <path
        d="M12 40 Q12 22 44 22 Q76 22 76 40"
        fill="none"
        stroke="url(#{uid}-gold)"
        stroke-width="4"
      />
      <rect x="20" y="25" width="6" height="25" fill="url(#{uid}-gold)" />
      <rect x="62" y="25" width="6" height="25" fill="url(#{uid}-gold)" />
      <path
        d="M20 31 Q30 27 40 26"
        stroke="rgb(255 255 255 / 35%)"
        stroke-width="3"
        fill="none"
        stroke-linecap="round"
      />
    </g>

    {#if !open}
      <rect x="37" y="46" width="14" height="16" rx="3" fill="url(#{uid}-gold)" stroke="#9a5f08" />
      <path
        d="M44 51 a2.4 2.4 0 1 1 0.01 0 M44 53 v4"
        stroke="#5c3604"
        stroke-width="2"
        fill="#5c3604"
        stroke-linecap="round"
      />
    {/if}
  </svg>
  {#if chest.status === 'pending'}
    <span class="count">{chest.won}/{CHEST_COINS_NEEDED}</span>
  {/if}
</div>

<style>
  .chest {
    position: relative;
    width: 66px;
  }
  svg {
    width: 100%;
    overflow: visible;
  }
  .lid {
    transform-box: view-box;
    transform-origin: 82px 44px;
  }
  .open .lid {
    transform: rotate(-32deg) translate(-2px, -6px);
  }
  .rays {
    transform-box: view-box;
    transform-origin: 44px 44px;
    animation: turn 14s linear infinite;
  }
  .aura {
    animation: breathe 2.4s var(--ease-in-out) infinite alternate;
    transform-box: fill-box;
    transform-origin: center;
  }
  .opening .lid {
    animation: lid-open var(--dur-slow) var(--ease-bounce) 700ms both;
  }
  .opening .loot {
    animation: loot var(--dur-slow) var(--ease-bounce) 900ms both;
  }
  .opening .rays,
  .opening .aura {
    animation:
      fade-in var(--dur-slow) var(--ease-out) 900ms both,
      turn 14s linear 900ms infinite;
  }
  .opening {
    animation: jiggle var(--dur-slow) var(--ease-in-out) 200ms 1;
  }
  .lost {
    filter: grayscale(1);
    opacity: 0.5;
  }
  .count {
    position: absolute;
    bottom: -6px;
    left: 50%;
    translate: -50% 0;
    padding: 0 7px;
    border-radius: var(--radius-pill);
    background: var(--surface-raised);
    color: var(--c-text);
    font-size: var(--fs-xs);
    font-weight: var(--fw-bold);
    box-shadow:
      0 0 0 1px var(--c-hairline),
      var(--shadow-sm);
  }
  @keyframes turn {
    to {
      rotate: 360deg;
    }
  }
  @keyframes breathe {
    to {
      opacity: 0.55;
      transform: scale(0.9);
    }
  }
  @keyframes lid-open {
    from {
      transform: none;
    }
  }
  @keyframes loot {
    from {
      opacity: 0;
      transform: translateY(14px) scale(0.6);
    }
  }
  @keyframes fade-in {
    from {
      opacity: 0;
    }
  }
  @keyframes jiggle {
    25% {
      transform: rotate(-5deg);
    }
    75% {
      transform: rotate(5deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .chest,
    .chest * {
      animation: none !important;
    }
  }
</style>
