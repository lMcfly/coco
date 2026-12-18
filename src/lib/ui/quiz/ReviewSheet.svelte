<script lang="ts">
  import type { ReviewItem } from '../../core/quiz';
  import Button from '../common/Button.svelte';
  import Sheet from '../common/Sheet.svelte';

  let { items, onclose }: { items: ReviewItem[]; onclose: () => void } = $props();
</script>

<Sheet {onclose} label="Mes réponses">
  <h2>Tes réponses</h2>
  <ol>
    {#each items as item, i (i)}
      <li class:ok={item.ok}>
        <p class="q"><span class="n">{i + 1}</span>{item.question}</p>
        {#if item.ok}
          <p class="a good">✓ {item.right}</p>
        {:else}
          <p class="a bad">✗ {item.picked}</p>
          <p class="a good">✓ {item.right}</p>
        {/if}
        <p class="e">{item.explanation}</p>
      </li>
    {/each}
  </ol>
  <Button variant="soft" onclick={onclose}>Fermer</Button>
</Sheet>

<style>
  h2 {
    margin: 0 0 var(--sp-3);
    font-size: var(--fs-lg);
  }
  ol {
    list-style: none;
    margin: 0 0 var(--sp-4);
    padding: 0;
    display: grid;
    gap: var(--sp-3);
  }
  li {
    padding: var(--sp-3);
    border-radius: var(--radius-md);
    background: color-mix(in srgb, var(--c-text) 4%, transparent);
    border-left: 4px solid var(--c-error);
  }
  li.ok {
    border-left-color: var(--c-success);
  }
  p {
    margin: 0;
  }
  .q {
    font-weight: 700;
    display: flex;
    gap: var(--sp-2);
  }
  .n {
    flex: none;
    width: 1.5em;
    height: 1.5em;
    display: grid;
    place-items: center;
    border-radius: 50%;
    font-size: var(--fs-sm);
    background: var(--c-accent);
    color: var(--c-accent-text);
  }
  .a {
    margin-top: var(--sp-1);
    font-weight: 600;
  }
  .good {
    color: var(--c-success);
  }
  .bad {
    color: var(--c-error);
    text-decoration: line-through;
  }
  .e {
    margin-top: var(--sp-2);
    color: var(--c-text-soft);
    font-size: var(--fs-sm);
  }
</style>
