<script lang="ts">
  // Barre du bas des pages, à portée de pouce : retour rond à gauche (même place que le menu
  // de l'accueil), action principale à droite. Fond plein, sans flou.
  import type { Snippet } from 'svelte';
  import { haptic } from '../motion';

  let { onback, children }: { onback: () => void; children?: Snippet } = $props();

  function back() {
    haptic();
    onback();
  }
</script>

<nav class="bar" aria-label="Actions">
  <button class="round" aria-label="Retour" data-back onclick={back}>
    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
      <path
        d="M15 5l-7 7 7 7"
        fill="none"
        stroke="currentColor"
        stroke-width="2.8"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </button>
  {#if children}<div class="main">{@render children()}</div>{/if}
</nav>

<style>
  .bar {
    display: grid;
    grid-template-columns: 56px minmax(0, 1fr);
    align-items: center;
    gap: var(--sp-2);
    padding: var(--sp-2) var(--sp-4) calc(max(var(--safe-b), 12px) + var(--sp-4));
    background: linear-gradient(transparent, var(--c-bg) 30%);
    margin-top: calc(-1 * var(--sp-4));
    position: relative;
  }
  .main {
    display: grid;
  }
  .round {
    width: 56px;
    height: 56px;
    display: grid;
    place-items: center;
    border: 0;
    border-radius: 50%;
    background: var(--c-surface);
    color: var(--c-text);
    box-shadow:
      inset 0 1px 0 var(--c-sheen),
      0 0 0 1px var(--c-hairline),
      0 4px 0 color-mix(in srgb, var(--c-decor-soft) 70%, var(--c-text) 16%),
      var(--shadow-sm);
    transition: transform var(--dur-fast) var(--ease-out);
  }
  .round:active {
    transform: translateY(3px);
  }
</style>
