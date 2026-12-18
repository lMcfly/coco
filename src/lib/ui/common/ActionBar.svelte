<script lang="ts">
  // Barre du bas des pages : l'action principale, en pleine largeur, sous le pouce.
  // (Le retour reste en haut à gauche, et au glissement depuis le bord.)
  import type { Snippet } from 'svelte';

  let { children }: { children: Snippet } = $props();
</script>

<nav class="bar" aria-label="Actions">{@render children()}</nav>

<style>
  .bar {
    display: grid;
    padding: var(--sp-2) 20px var(--bottom-gap);
    background: linear-gradient(transparent, var(--c-bg) 30%);
    margin-top: calc(-1 * var(--sp-4));
    position: relative;
  }
  .bar:not(:has(*)) {
    display: none;
  }
</style>
