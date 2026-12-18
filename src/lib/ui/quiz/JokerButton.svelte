<script lang="ts">
  import { haptic } from '../motion';

  let { count, used, onuse }: { count: number; used: boolean; onuse: () => void } = $props();

  function use() {
    if (used) return;
    haptic(20);
    onuse();
  }
</script>

<div class="joker">
  <button
    class:used
    disabled={used}
    onclick={use}
    aria-label="Joker 50/50 : retirer deux mauvaises réponses"
  >
    <span class="card" aria-hidden="true">🃏</span>
    {#if used}
      Deux réponses en moins !
    {:else}
      Joker 50/50 <span class="count">×{count}</span>
    {/if}
  </button>
  {#if !used}<p class="hint">Gagné en ouvrant un coffre · un par jour</p>{/if}
</div>

<style>
  .joker {
    display: grid;
    justify-items: center;
    gap: var(--sp-1);
    margin-top: var(--sp-4);
  }
  button {
    display: inline-flex;
    align-items: center;
    gap: var(--sp-2);
    min-height: 44px;
    padding: var(--sp-2) var(--sp-4);
    border: 0;
    border-radius: 999px;
    background: color-mix(in srgb, var(--c-accent) 22%, var(--c-surface));
    color: var(--c-text);
    font: inherit;
    font-weight: var(--fw-bold);
    font-size: var(--fs-sm);
    box-shadow:
      0 0 0 1px var(--c-hairline),
      0 3px 0 color-mix(in srgb, var(--c-decor-soft) 70%, var(--c-text) 16%);
    transition: transform var(--dur-fast) var(--ease-out);
    animation: rise var(--dur-slow) var(--ease-out) 450ms both;
  }
  button:active:not(:disabled) {
    transform: translateY(3px);
  }
  .used {
    opacity: 0.75;
    box-shadow: 0 0 0 1px var(--c-hairline);
  }
  .card {
    font-size: 1.2em;
  }
  .count {
    padding: 0 var(--sp-2);
    border-radius: 999px;
    background: var(--c-surface);
  }
  .hint {
    margin: 0;
    font-size: var(--fs-xs);
    color: var(--c-text-soft);
    opacity: 0.75;
  }
  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    button {
      animation: none;
    }
  }
</style>
