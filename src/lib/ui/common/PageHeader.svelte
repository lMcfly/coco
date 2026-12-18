<script lang="ts">
  import Button from './Button.svelte';

  let { title, onback }: { title: string; onback: () => void } = $props();
</script>

<header>
  <Button variant="ghost" label="Retour" back onclick={onback}>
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
  </Button>
  <h1>{title}</h1>
</header>

<style>
  header {
    display: flex;
    align-items: center;
    gap: var(--sp-1);
    padding: var(--sp-2) var(--sp-3) var(--sp-2) var(--sp-1);
  }
  h1 {
    margin: 0;
    font-size: var(--fs-lg);
  }
</style>
