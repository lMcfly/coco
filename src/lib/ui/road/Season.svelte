<script lang="ts">
  // Décor de saison : quelques particules légères qui flottent devant la route
  // (neige, pétales, lucioles, feuilles). Discret, sans interaction, coupé si mouvement réduit.
  import type { Season } from '../../core/themes';

  let { season }: { season: Season } = $props();

  // Positions et rythmes fixes (pas d'aléatoire : même rendu à chaque visite).
  const FLAKES = [
    [6, 0, 11, 0.9],
    [18, 3.5, 14, 0.7],
    [31, 7, 12, 1],
    [44, 1.5, 16, 0.6],
    [57, 9, 13, 0.85],
    [69, 4.5, 15, 0.75],
    [81, 11, 12, 0.95],
    [92, 2.5, 17, 0.65],
    [25, 13, 14, 0.8],
    [75, 6.5, 13, 0.7],
  ] as const;
</script>

<div class="season {season}" aria-hidden="true">
  {#each FLAKES as [x, delay, dur, size], i (i)}
    <span
      class="p"
      style:left="{x}%"
      style:animation-delay="-{delay}s"
      style:animation-duration="{dur}s"
      style:--s={size}
    >
      {#if season === 'winter'}
        <svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4" /></svg>
      {:else if season === 'spring'}
        <svg viewBox="0 0 10 10"><path d="M5 0C8 2 9 6 5 10 1 6 2 2 5 0Z" /></svg>
      {:else if season === 'summer'}
        <svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="2.2" /></svg>
      {:else}
        <svg viewBox="0 0 10 10"><path d="M1 9C1 4 4 1 9 1 9 6 6 9 1 9Z" /></svg>
      {/if}
    </span>
  {/each}
</div>

<style>
  .season {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
    z-index: 1;
  }
  .p {
    position: absolute;
    top: -20px;
    width: calc(10px * var(--s));
    height: calc(10px * var(--s));
    animation-name: fall;
    animation-timing-function: linear;
    animation-iteration-count: infinite;
  }
  svg {
    display: block;
    width: 100%;
    height: 100%;
  }
  /* Neige fine et inégale : des flocons, pas des pastilles. */
  .winter .p {
    width: calc(6px * var(--s));
    height: calc(6px * var(--s));
  }
  .winter svg {
    fill: #fff;
    opacity: calc(var(--s) * 0.6);
  }
  .spring svg {
    fill: #f8b4c8;
    opacity: 0.8;
  }
  .summer svg {
    fill: #fff3a0;
    filter: drop-shadow(0 0 4px #ffe066);
  }
  .summer .p {
    animation-name: float;
  }
  .autumn svg {
    fill: #e8913a;
    opacity: 0.8;
  }
  @keyframes fall {
    0% {
      transform: translate(0, 0) rotate(0deg);
      opacity: 0;
    }
    10% {
      opacity: 1;
    }
    50% {
      transform: translate(18px, 52vh) rotate(160deg);
    }
    90% {
      opacity: 1;
    }
    100% {
      transform: translate(-6px, 105vh) rotate(320deg);
      opacity: 0;
    }
  }
  @keyframes float {
    0% {
      transform: translate(0, 30vh);
      opacity: 0;
    }
    25% {
      opacity: 1;
    }
    50% {
      transform: translate(20px, 55vh);
      opacity: 0.4;
    }
    75% {
      opacity: 1;
    }
    100% {
      transform: translate(-10px, 80vh);
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .season {
      display: none;
    }
  }
</style>
