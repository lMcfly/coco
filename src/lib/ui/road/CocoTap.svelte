<script lang="ts">
  // Coco sur la route : on peut le toucher, il saute et lance une phrase.
  // (Mais pas 15 fois d'affilée.)
  import { EGG_AFTER, isEgg, nextTap, NO_STREAK } from '../../core/egg';
  import Coco from '../coco/Coco.svelte';
  import Dread from '../coco/Dread.svelte';
  import { PHRASES } from '../coco/phrases';
  import { haptic } from '../motion';
  import type { ThemeId } from '../../core/themes';
  import type { Emotion } from '../coco/types';

  let {
    emotion,
    theme,
    party,
    onpoke,
  }: { emotion: Emotion; theme: ThemeId | null; party: boolean; onpoke: (line: string) => void } =
    $props();

  let pokes = $state(0);
  let streak = NO_STREAK;
  let dread = $state(false);

  function poke() {
    streak = nextTap(streak, performance.now());
    if (isEgg(streak)) return void (dread = true);
    pokes += 1;
    haptic(12);
    const lines = PHRASES.poke;
    onpoke(lines[(pokes - 1) % lines.length] ?? '');
  }
</script>

<button class="tap vt-coco" onclick={poke} aria-label="Toucher Coco">
  {#key pokes}
    <span class="hop" class:party class:jump={pokes > 0}>
      <Coco emotion={party || pokes > 0 ? 'very-happy' : emotion} {theme} size={92} />
    </span>
  {/key}
</button>
{#if dread}
  <Dread
    onclose={() => {
      dread = false;
      streak = NO_STREAK;
      onpoke(EGG_AFTER);
    }}
  />
{/if}

<style>
  .tap {
    pointer-events: auto;
    display: block;
    padding: 0;
    border: 0;
    background: none;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  .hop {
    display: block;
  }
  .hop.party {
    animation: hop var(--dur-slow) var(--ease-bounce) 350ms 2 alternate;
  }
  .hop.jump {
    animation: jump 380ms var(--ease-bounce);
  }
  @keyframes hop {
    to {
      transform: translateY(-18px) rotate(-6deg);
    }
  }
  @keyframes jump {
    40% {
      transform: translateY(-22px) rotate(12deg) scale(1.05);
    }
    70% {
      transform: translateY(0) rotate(-4deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .hop.party,
    .hop.jump {
      animation: none;
    }
  }
</style>
