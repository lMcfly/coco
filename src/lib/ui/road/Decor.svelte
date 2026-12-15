<script lang="ts">
  import type { ThemeId } from '../../core/themes';
  import Anglais from './decors/Anglais.svelte';
  import Culture from './decors/Culture.svelte';
  import Finance from './decors/Finance.svelte';
  import Francais from './decors/Francais.svelte';
  import HistoireGeo from './decors/HistoireGeo.svelte';
  import Pop from './decors/Pop.svelte';

  /**
   * Décor du thème, en deux plans :
   * - au fond, des collines douces qui défilent plus lentement (parallaxe) ;
   * - au sol, quelques objets 2.5D (1 toutes les 3 pièces) du côté libre de la route (`spots`).
   */
  let {
    theme,
    height,
    scroll,
    spots,
  }: {
    theme: ThemeId;
    height: number;
    scroll: number;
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

  const HILL = 420;
  const hills = $derived(
    Array.from({ length: Math.ceil(height / HILL) + 2 }, (_, i) => ({
      top: i * HILL - 120,
      left: i % 2 === 0,
      w: 230 + ((i * 53) % 90),
    })),
  );
</script>

<div class="decor" aria-hidden="true">
  <div class="far" style:transform="translateY({scroll * 0.35}px)">
    {#each hills as h, i (i)}
      <svg
        class="hill"
        viewBox="0 0 200 120"
        style:top="{h.top}px"
        style:width="{h.w}px"
        style:left={h.left ? `-${h.w * 0.35}px` : 'auto'}
        style:right={h.left ? 'auto' : `-${h.w * 0.35}px`}
      >
        <path class="back" d="M0 120 Q40 20 100 40 T200 30 V120 Z" />
        <path class="front" d="M0 120 Q60 50 120 70 T200 80 V120 Z" />
      </svg>
    {/each}
  </div>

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
  .far {
    position: absolute;
    inset: 0;
    will-change: transform;
  }
  .hill {
    position: absolute;
    opacity: 0.85;
  }
  .back {
    fill: color-mix(in srgb, var(--c-decor) 20%, var(--c-bg));
  }
  .front {
    fill: color-mix(in srgb, var(--c-decor) 32%, var(--c-bg));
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
