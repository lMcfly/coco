<script lang="ts">
  import type { Chest } from '../../core/chests';
  import { CHEST_COINS_NEEDED } from '../../core/chests';

  let { chest }: { chest: Chest } = $props();
  const label = $derived(
    chest.status === 'open'
      ? `Coffre de la semaine ${chest.week} ouvert`
      : chest.status === 'lost'
        ? `Coffre de la semaine ${chest.week} resté fermé`
        : `Coffre de la semaine ${chest.week} : ${chest.won} pièces sur ${CHEST_COINS_NEEDED}`,
  );
</script>

<div class="chest {chest.status}" role="img" aria-label={label}>
  <svg viewBox="0 0 80 70" aria-hidden="true">
    <ellipse cx="40" cy="64" rx="30" ry="5" fill="rgb(60 40 10 / 18%)" />
    <rect x="10" y="30" width="60" height="32" rx="5" fill="#9a5a1c" />
    <rect x="10" y="30" width="60" height="7" fill="#7a4512" />
    <g class="lid">
      <path d="M10 32 V24 Q10 10 40 10 Q70 10 70 24 V32 Z" fill="#b8702a" />
      <path d="M10 24 Q10 10 40 10 Q70 10 70 24" fill="none" stroke="#f7c331" stroke-width="4" />
    </g>
    <rect x="34" y="28" width="12" height="14" rx="2" fill="#f7c331" />
    <path d="M10 46 H70" stroke="#f7c331" stroke-width="4" />
    {#if chest.status === 'open'}
      <g class="glow">
        <circle cx="40" cy="20" r="10" fill="#fff2a8" opacity="0.8" />
        <circle cx="30" cy="16" r="3" fill="#fff" />
        <circle cx="52" cy="12" r="2.5" fill="#fff" />
      </g>
    {/if}
  </svg>
  {#if chest.status === 'pending'}
    <span class="count">{chest.won}/{CHEST_COINS_NEEDED}</span>
  {/if}
</div>

<style>
  .chest {
    position: relative;
    width: 58px;
  }
  svg {
    width: 100%;
    overflow: visible;
  }
  .open .lid {
    transform-box: fill-box;
    transform-origin: 10% 100%;
    transform: rotate(-24deg) translateY(-4px);
  }
  .lost {
    filter: grayscale(1);
    opacity: 0.55;
  }
  .glow {
    animation: twinkle 1.6s var(--ease-in-out) infinite alternate;
  }
  .count {
    position: absolute;
    bottom: -6px;
    left: 50%;
    translate: -50% 0;
    padding: 0 6px;
    border-radius: var(--radius-pill);
    background: var(--c-surface);
    color: var(--c-text);
    font-size: var(--fs-xs);
    font-weight: var(--fw-bold);
    box-shadow: var(--shadow-sm);
  }
  @keyframes twinkle {
    to {
      opacity: 0.4;
    }
  }
</style>
