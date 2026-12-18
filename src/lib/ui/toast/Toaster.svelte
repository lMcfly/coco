<script lang="ts">
  // Pile de notifications : en haut, sous la barre d'état ; ne bloque jamais les touches.
  import { flip } from 'svelte/animate';
  import { fade, fly } from 'svelte/transition';
  import { DUR, ms } from '../motion';
  import { toasts, type Toast } from './toasts.svelte';

  function tap(t: Toast) {
    toasts.dismiss(t.id);
    t.onclick?.();
  }
</script>

<output class="stack" aria-live="polite">
  {#each toasts.list as t (t.id)}
    <button
      class="toast {t.kind}"
      animate:flip={{ duration: ms(DUR.base) }}
      in:fly={{ y: -30, duration: ms(DUR.slow) }}
      out:fade={{ duration: ms(DUR.fast) }}
      onclick={() => tap(t)}
    >
      {#if t.icon}<span class="icon" aria-hidden="true">{t.icon}</span>{/if}
      <span class="text">
        {#if t.label}<small>{t.label}</small>{/if}
        <strong>{t.text}</strong>
      </span>
    </button>
  {/each}
</output>

<style>
  .stack {
    /* Reste en place pendant les changements d'écran. */
    view-transition-name: toasts;
    position: fixed;
    /* Sous les en-têtes (≈ 64 px) : les boutons Retour / Menu restent touchables. */
    top: calc(var(--safe-t) + 76px);
    left: var(--sp-3);
    right: var(--sp-3);
    z-index: 60;
    display: grid;
    justify-items: center;
    gap: var(--sp-2);
    pointer-events: none;
  }
  .toast {
    pointer-events: auto;
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    max-width: min(100%, 420px);
    min-height: 44px;
    padding: var(--sp-2) var(--sp-4);
    border: 0;
    border-radius: var(--radius-lg);
    background: var(--c-surface);
    color: var(--c-text);
    font: inherit;
    text-align: left;
    box-shadow:
      0 0 0 1px var(--c-hairline),
      var(--shadow-lg);
  }
  .success {
    box-shadow:
      inset 4px 0 0 var(--c-success),
      0 0 0 1px var(--c-hairline),
      var(--shadow-lg);
  }
  .error {
    box-shadow:
      inset 4px 0 0 var(--c-error),
      0 0 0 1px var(--c-hairline),
      var(--shadow-lg);
  }
  .medal {
    padding-left: var(--sp-2);
  }
  .icon {
    flex: none;
    font-size: 1.3rem;
  }
  .medal .icon {
    width: 44px;
    height: 44px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    font-size: 1.5rem;
    background: radial-gradient(circle at 35% 30%, #fff1a8, #f5c542 55%, #b7791f);
    animation: spin 800ms var(--ease-out) both;
  }
  .text {
    display: grid;
    min-width: 0;
  }
  small {
    color: var(--c-text-soft);
    font-size: var(--fs-xs);
  }
  strong {
    font-size: var(--fs-sm);
  }
  @keyframes spin {
    from {
      transform: rotateY(540deg) scale(0.4);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .medal .icon {
      animation: none;
    }
  }
</style>
