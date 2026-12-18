<script lang="ts">
  import type { ThemeId } from '../../core/themes';
  import Anglais from './decors/Anglais.svelte';
  import Culture from './decors/Culture.svelte';
  import Finance from './decors/Finance.svelte';
  import Francais from './decors/Francais.svelte';
  import HistoireGeo from './decors/HistoireGeo.svelte';
  import Pop from './decors/Pop.svelte';

  /**
   * Décor du thème : au sol, quelques objets 2.5D (1 toutes les 3 pièces) du côté libre de la route (`spots`).
   */
  let {
    theme,
    spots,
  }: {
    theme: ThemeId;
    spots: readonly { x: number; y: number; k: number }[];
  } = $props();

  const BY_THEME = {
    anglais: Anglais,
    finance: Finance,
    culture: Culture,
    'histoire-geo': HistoireGeo,
    francais: Francais,
    pop: Pop,
  } as const;
  const Item = $derived(BY_THEME[theme]);
  const KINDS = 5;
</script>

<div class="decor" aria-hidden="true">
  {#each spots as s (s.k)}
    <svg
      class="prop"
      viewBox="0 0 100 100"
      style:left="{s.x}px"
      style:top="{s.y}px"
      style:--size="{84 + ((s.k * 7) % 12)}px"
    >
      <Item kind={s.k % KINDS} />
    </svg>
  {/each}
</div>

<style>
  .decor {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  .prop {
    position: absolute;
    width: var(--size);
    height: var(--size);
    translate: -50% -60%;
    overflow: visible;
    filter: drop-shadow(0 6px 6px rgb(0 0 0 / 14%));
  }
</style>
