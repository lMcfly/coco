<script lang="ts">
  import type { Part } from './types';
  let { part }: { part: Part } = $props();
  const id = $props.id();
</script>

{#if part === 'body'}
  <!-- Gravure £ : creux sombre + arête claire décalée (effet embossé). -->
  <text class="emboss light" x="100.8" y="171.8">£</text>
  <text class="emboss dark" x="100" y="171">£</text>
{:else if part === 'head'}
  <defs>
    <radialGradient id="{id}-felt" cx="35%" cy="25%" r="80%">
      <stop offset="0" stop-color="#5a524c" />
      <stop offset="0.5" stop-color="#2a2522" />
      <stop offset="1" stop-color="#0d0b0a" />
    </radialGradient>
    <linearGradient id="{id}-band" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#b8283c" />
      <stop offset="1" stop-color="#6a1220" />
    </linearGradient>
    <linearGradient id="{id}-brim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4a433e" />
      <stop offset="1" stop-color="#0d0b0a" />
    </linearGradient>
  </defs>
  <ellipse cx="100" cy="53" rx="55" ry="10" fill="#0a0908" />
  <ellipse cx="100" cy="50" rx="55" ry="10" fill="url(#{id}-brim)" />
  <path d="M64 50 Q62 4 100 4 Q138 4 136 50 Z" fill="url(#{id}-felt)" />
  <path d="M64 40 Q100 46 136 40 L136 49 Q100 55 64 49 Z" fill="url(#{id}-band)" />
  <ellipse
    cx="84"
    cy="18"
    rx="12"
    ry="6"
    fill="#fff"
    opacity="0.18"
    transform="rotate(-25 84 18)"
  />
{/if}

<style>
  .emboss {
    font: 900 22px var(--font-ui);
    text-anchor: middle;
  }
  .light {
    fill: #fff1b0;
    opacity: 0.7;
  }
  .dark {
    fill: #a8650a;
    opacity: 0.8;
  }
</style>
