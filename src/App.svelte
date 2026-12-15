<script lang="ts">
  import type { Component } from 'svelte';
  import { APP_NAME } from './lib/core/app';
  import Coco from './lib/ui/coco/Coco.svelte';

  // Page de démo interne : jamais incluse dans le build de production.
  let DevPage = $state<Component | null>(null);
  if (import.meta.env.DEV && location.hash === '#/dev/coco') {
    void import('./pages/dev/DevCoco.svelte').then((m) => (DevPage = m.default));
  }
</script>

{#if DevPage}
  <DevPage />
{:else}
  <main>
    <Coco emotion="happy" size={150} />
    <h1>{APP_NAME}</h1>
    <p>Le quiz du jour arrive bientôt.</p>
  </main>
{/if}

<style>
  main {
    height: 100%;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: var(--sp-3);
    text-align: center;
    padding: var(--sp-5);
  }
  h1 {
    margin: 0;
    font-size: var(--fs-2xl);
  }
  p {
    margin: 0;
    color: var(--c-text-soft);
  }
</style>
