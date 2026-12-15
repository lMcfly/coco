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
   * - au fond, un paysage doux (collines, bulles de lumière) qui défile plus lentement (parallaxe) ;
   * - au sol, des objets 2.5D posés du côté où la route laisse de la place (`spots`).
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
  const clouds = $derived(
    Array.from({ length: Math.ceil(height / 300) }, (_, i) => ({
      top: i * 300 + ((i * 71) % 120),
      left: (i * 41) % 80,
      w: 70 + ((i * 29) % 60),
      delay: (i % 5) * 1.3,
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
    {#each clouds as c, i (i)}
      <svg
        class="cloud"
        viewBox="0 0 120 50"
        style:top="{c.top}px"
        style:left="{c.left}%"
        style:width="{c.w}px"
        style:animation-delay="{c.delay}s"
      >
        <path
          d="M14 46 Q0 46 2 34 Q4 24 18 26 Q20 8 42 10 Q56 0 70 12 Q92 6 96 26 Q118 24 118 38 Q118 46 104 46 Z"
        />
      </svg>
    {/each}
  </div>

  {#each spots as s (s.k)}
    <svg
      class="prop"
      viewBox="0 0 100 100"
      style:left="{s.x}px"
      style:top="{s.y}px"
      style:--size="{92 + ((s.k * 7) % 20)}px"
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
  .cloud {
    position: absolute;
    fill: color-mix(in srgb, var(--c-surface) 80%, transparent);
    opacity: 0.7;
    animation: drift 9s var(--ease-in-out) infinite alternate;
  }
  .prop {
    position: absolute;
    width: var(--size);
    height: var(--size);
    translate: -50% -60%;
    overflow: visible;
    filter: drop-shadow(0 6px 6px rgb(0 0 0 / 14%));
  }
  @keyframes drift {
    to {
      transform: translateX(24px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .cloud {
      animation: none;
    }
  }
</style>
