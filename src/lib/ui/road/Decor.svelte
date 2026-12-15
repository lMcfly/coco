<script lang="ts">
  import type { ThemeId } from '../../core/themes';
  import Anglais from './decors/Anglais.svelte';
  import Culture from './decors/Culture.svelte';
  import Finance from './decors/Finance.svelte';
  import Francais from './decors/Francais.svelte';
  import HistoireGeo from './decors/HistoireGeo.svelte';
  import Pop from './decors/Pop.svelte';

  /** Décor du thème le long de la route ; `scroll` sert à la parallaxe douce. */
  let { theme, height, scroll }: { theme: ThemeId; height: number; scroll: number } = $props();

  const BY_THEME = {
    anglais: Anglais,
    finance: Finance,
    culture: Culture,
    'histoire-geo': HistoireGeo,
    francais: Francais,
    pop: Pop,
  } as const;
  const Item = $derived(BY_THEME[theme]);
  const STEP = 230;
  const items = $derived(
    Array.from({ length: Math.ceil(height / STEP) + 1 }, (_, i) => ({
      kind: i % 4,
      top: i * STEP + 40,
      left: i % 2 === 0,
      size: 64 + ((i * 17) % 28),
      tilt: ((i * 23) % 24) - 12,
    })),
  );
</script>

<div class="decor" aria-hidden="true" style:transform="translateY({scroll * 0.25}px)">
  {#each items as it, i (i)}
    <svg
      viewBox="0 0 80 80"
      width={it.size}
      height={it.size}
      style:top="{it.top}px"
      style:left={it.left ? '4%' : 'auto'}
      style:right={it.left ? 'auto' : '4%'}
      style:rotate="{it.tilt}deg"
    >
      <Item kind={it.kind} />
    </svg>
  {/each}
</div>

<style>
  .decor {
    position: absolute;
    inset: 0;
    pointer-events: none;
    will-change: transform;
  }
  svg {
    position: absolute;
    opacity: 0.5;
    filter: drop-shadow(0 4px 4px rgb(40 20 0 / 18%));
  }
</style>
