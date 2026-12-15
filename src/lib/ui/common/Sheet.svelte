<script lang="ts">
  import type { Snippet } from 'svelte';
  import { fade, fly } from 'svelte/transition';
  import { DUR, ms } from '../motion';

  let { onclose, children }: { onclose: () => void; children: Snippet } = $props();
</script>

<div
  class="backdrop"
  transition:fade={{ duration: ms(DUR.base) }}
  onclick={onclose}
  aria-hidden="true"
></div>
<div
  class="sheet"
  role="dialog"
  aria-modal="true"
  transition:fly={{ y: 300, duration: ms(DUR.slow) }}
>
  <div class="grip" aria-hidden="true"></div>
  {@render children()}
</div>

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    background: var(--c-overlay);
    z-index: 20;
  }
  .sheet {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 21;
    max-height: 85%;
    overflow-y: auto;
    background: var(--c-surface);
    color: var(--c-text);
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
    padding: var(--sp-3) var(--sp-5) calc(var(--sp-5) + env(safe-area-inset-bottom));
    box-shadow: var(--shadow-lg);
  }
  .grip {
    width: 44px;
    height: 5px;
    border-radius: var(--radius-pill);
    background: var(--c-decor-soft);
    margin: 0 auto var(--sp-3);
  }
</style>
