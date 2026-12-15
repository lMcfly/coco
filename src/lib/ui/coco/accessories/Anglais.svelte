<script lang="ts">
  import ContactShadow from './ContactShadow.svelte';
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
  <ContactShadow cy={66} rx={52} ry={9} />
  <g transform="rotate(-9 100 52)">
    <path d="M38 56 Q40 64 100 66 Q160 64 162 56 Q160 47 100 46 Q40 47 38 56 Z" fill="#0a0908" />
    <path
      d="M38 53 Q36 45 52 44 Q100 40 148 44 Q164 45 162 53 Q158 60 100 61 Q42 60 38 53 Z"
      fill="url(#{id}-brim)"
    />
    <path d="M60 51 Q57 -2 100 -2 Q143 -2 140 51 Q100 57 60 51 Z" fill="url(#{id}-felt)" />
    <path d="M61 40 Q100 47 139 40 L140 50 Q100 57 60 50 Z" fill="url(#{id}-band)" />
    <path d="M128 41 l7 -1 v9 l-7 1 Z" fill="#8a1a2c" />
    <ellipse
      cx="82"
      cy="14"
      rx="13"
      ry="6"
      fill="#fff"
      opacity="0.2"
      transform="rotate(-25 82 14)"
    />
  </g>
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
