<script lang="ts">
  import type { Snippet } from 'svelte';
  import { haptic } from '../motion';

  let {
    variant = 'primary',
    size = 'md',
    disabled = false,
    onclick,
    children,
    label,
  }: {
    variant?: 'primary' | 'ghost' | 'soft';
    size?: 'md' | 'lg';
    disabled?: boolean;
    onclick?: () => void;
    children: Snippet;
    label?: string;
  } = $props();

  function press() {
    haptic();
    onclick?.();
  }
</script>

<button class="{variant} {size}" {disabled} onclick={press} aria-label={label}>
  {@render children()}
</button>

<style>
  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--sp-2);
    min-height: var(--tap-min);
    padding: var(--sp-2) var(--sp-5);
    border: 0;
    border-radius: var(--radius-pill);
    font-weight: var(--fw-bold);
    font-size: var(--fs-md);
    cursor: pointer;
    transition:
      transform var(--dur-fast) var(--ease-out),
      box-shadow var(--dur-fast) var(--ease-out),
      opacity var(--dur-base);
  }
  .lg {
    min-height: 60px;
    padding: var(--sp-3) var(--sp-6);
    font-size: var(--fs-lg);
  }
  .primary {
    background: var(--c-accent);
    color: var(--c-accent-text);
    box-shadow:
      0 4px 0 color-mix(in srgb, var(--c-accent) 60%, #000),
      var(--shadow-md);
  }
  .primary:active:not(:disabled) {
    transform: translateY(3px);
    box-shadow:
      0 1px 0 color-mix(in srgb, var(--c-accent) 60%, #000),
      var(--shadow-sm);
  }
  .soft {
    background: var(--c-surface);
    color: var(--c-text);
    box-shadow: var(--shadow-sm);
  }
  .ghost {
    background: transparent;
    color: var(--c-text);
  }
  .soft:active:not(:disabled),
  .ghost:active:not(:disabled) {
    transform: scale(0.96);
  }
  button:disabled {
    opacity: 0.5;
    cursor: default;
  }
</style>
