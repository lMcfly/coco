<svelte:options namespace="svg" />

<script lang="ts">
  // Socle 2.5D sous une pièce de la route (doré une fois la pièce gagnée).
  let { gold = false, today = false }: { gold?: boolean; today?: boolean } = $props();
</script>

<g class:gold>
  <path class="side" d="M8 94 a42 13 0 0 0 84 0 v8 a42 13 0 0 1 -84 0 Z" />
  <ellipse class="top" cx="50" cy="94" rx="42" ry="13" />
  <ellipse class="inner" cx="50" cy="94" rx="33" ry="9.5" />
  {#if today}<ellipse class="halo" cx="50" cy="94" rx="36" ry="10.5" />{/if}
</g>

<style>
  .top {
    fill: color-mix(in srgb, var(--c-decor-soft) 70%, #fff 30%);
  }
  .inner {
    fill: color-mix(in srgb, var(--c-decor-soft) 85%, #000 10%);
  }
  .side {
    fill: color-mix(in srgb, var(--c-decor-soft) 60%, #000 35%);
  }
  .gold .top {
    fill: #ffe9a3;
  }
  .gold .inner {
    fill: #f3c95a;
  }
  .gold .side {
    fill: #b97a12;
  }
  .halo {
    fill: none;
    stroke: #ffd23f;
    stroke-width: 2.5;
    transform-box: fill-box;
    transform-origin: center;
    animation: halo 1.8s var(--ease-out) infinite;
  }
  @keyframes halo {
    from {
      opacity: 0.9;
      transform: scale(0.8);
    }
    to {
      opacity: 0;
      transform: scale(1.25);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .halo {
      animation: none;
    }
  }
</style>
