<script lang="ts">
  // Page interne de démo (`#/dev/coco`), chargée seulement en développement.
  import { THEME_IDS, THEME_NAMES, type ThemeId } from '../../lib/core/themes';
  import Coco from '../../lib/ui/coco/Coco.svelte';
  import { PHRASES } from '../../lib/ui/coco/phrases';
  import { EMOTIONS } from '../../lib/ui/coco/types';

  let theme = $state<ThemeId | null>(null);

  $effect(() => {
    if (theme) document.documentElement.dataset.theme = theme;
    else delete document.documentElement.dataset.theme;
  });
</script>

<div class="scroll">
  <main>
    <h1>Coco — démo</h1>
    <div class="themes">
      <button class:on={theme === null} onclick={() => (theme = null)}>Sans thème</button>
      {#each THEME_IDS as t (t)}
        <button class:on={theme === t} onclick={() => (theme = t)}>{THEME_NAMES[t]}</button>
      {/each}
    </div>
    <div class="grid">
      {#each EMOTIONS as emotion (emotion)}
        <figure>
          <Coco {emotion} {theme} size={130} />
          <figcaption>{emotion}</figcaption>
        </figure>
      {/each}
    </div>
    <h2>Phrases</h2>
    {#each Object.entries(PHRASES) as [category, list] (category)}
      <p><strong>{category}</strong> — {list.join(' · ')}</p>
    {/each}
  </main>
</div>

<style>
  main {
    padding: var(--sp-4);
  }
  .themes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
  }
  .themes button {
    border: 2px solid var(--c-accent);
    border-radius: var(--radius-pill);
    background: var(--c-surface);
    color: var(--c-text);
    padding: 0 var(--sp-3);
  }
  .themes button.on {
    background: var(--c-accent);
    color: var(--c-accent-text);
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: var(--sp-4);
    margin-top: var(--sp-5);
  }
  figure {
    margin: 0;
    display: grid;
    justify-items: center;
    gap: var(--sp-2);
    background: var(--c-surface);
    border-radius: var(--radius-lg);
    padding: var(--sp-4) var(--sp-2);
    box-shadow: var(--shadow-sm);
  }
  figcaption {
    color: var(--c-text-soft);
    font-size: var(--fs-sm);
  }
  p {
    font-size: var(--fs-sm);
  }
</style>
