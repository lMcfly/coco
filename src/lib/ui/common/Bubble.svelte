<script lang="ts">
  import { scale } from 'svelte/transition';
  import { DUR, ms } from '../motion';

  let { text, tail = 'bottom' }: { text: string; tail?: 'bottom' | 'left' } = $props();
</script>

{#key text}
  <p
    class="bubble tail-{tail}"
    in:scale={{ start: 0.7, duration: ms(DUR.slow) }}
    aria-live="polite"
  >
    {text}
  </p>
{/key}

<style>
  .bubble {
    position: relative;
    margin: 0;
    max-width: 240px;
    padding: var(--sp-2) var(--sp-3);
    border-radius: var(--radius-md);
    background: var(--c-surface);
    background-image: var(--surface-raised);
    color: var(--c-text);
    font-size: var(--fs-sm);
    font-weight: var(--fw-bold);
    line-height: var(--lh-tight);
    text-align: center;
    box-shadow:
      inset 0 1px 0 var(--c-sheen),
      0 0 0 1px var(--c-hairline),
      var(--shadow-md);
  }
  .bubble::after {
    content: '';
    position: absolute;
    width: 14px;
    height: 14px;
    background: inherit;
    rotate: 45deg;
  }
  .tail-bottom::after {
    left: calc(50% - 7px);
    bottom: -6px;
  }
  .tail-left::after {
    left: -6px;
    top: calc(50% - 7px);
  }
</style>
