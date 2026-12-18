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
    back = false,
  }: {
    variant?: 'primary' | 'ghost' | 'soft';
    size?: 'md' | 'lg';
    disabled?: boolean;
    onclick?: () => void;
    children: Snippet;
    label?: string;
    /** Bouton « Retour » de l'écran (cible du glissement depuis le bord gauche). */
    back?: boolean;
  } = $props();

  function press() {
    haptic();
    onclick?.();
  }
</script>

<button
  class="{variant} {size}"
  {disabled}
  onclick={press}
  aria-label={label}
  data-back={back ? '' : undefined}
>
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
    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--c-accent) 82%, #fff) 0%,
      var(--c-accent) 55%
    );
    color: var(--c-accent-text);
    letter-spacing: 0.01em;
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 35%),
      0 4px 0 color-mix(in srgb, var(--c-accent) 60%, #000),
      0 10px 24px color-mix(in srgb, var(--c-accent) 35%, transparent);
  }
  .primary:active:not(:disabled) {
    transform: translateY(3px);
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 35%),
      0 1px 0 color-mix(in srgb, var(--c-accent) 60%, #000),
      0 4px 12px color-mix(in srgb, var(--c-accent) 30%, transparent);
  }
  .soft {
    background: var(--surface-raised);
    color: var(--c-text);
    box-shadow:
      inset 0 1px 0 var(--c-sheen),
      0 0 0 1px var(--c-hairline),
      var(--shadow-sm);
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
