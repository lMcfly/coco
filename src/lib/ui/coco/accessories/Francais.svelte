<script lang="ts">
  import ContactShadow from './ContactShadow.svelte';
  import Thumb from './Thumb.svelte';
  import type { Part } from './types';
  let { part }: { part: Part } = $props();
  const id = $props.id();
</script>

{#if part === 'head'}
  <defs>
    <radialGradient id="{id}-wool" cx="35%" cy="30%" r="80%">
      <stop offset="0" stop-color="#4a5fb0" />
      <stop offset="0.55" stop-color="#22336e" />
      <stop offset="1" stop-color="#0f1838" />
    </radialGradient>
  </defs>
  <ContactShadow cx={96} cy={60} rx={50} ry={8} />
  <g transform="rotate(-12 100 46)">
    <ellipse cx="98" cy="54" rx="50" ry="8" fill="#0b1230" />
    <path
      d="M44 50 Q40 22 96 20 Q160 20 154 46 Q150 58 98 58 Q48 58 44 50 Z"
      fill="url(#{id}-wool)"
    />
    <path d="M50 52 Q98 62 150 50" stroke="#0b1230" stroke-width="3" fill="none" opacity="0.6" />
    <ellipse cx="78" cy="32" rx="20" ry="6" fill="#fff" opacity="0.16" />
    <path
      d="M98 21 q2 -10 9 -11"
      stroke="#22336e"
      stroke-width="5"
      fill="none"
      stroke-linecap="round"
    />
  </g>
{:else if part === 'hand'}
  <defs>
    <linearGradient id="{id}-feather" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="#e9dccb" />
      <stop offset="0.5" stop-color="#ffffff" />
      <stop offset="1" stop-color="#d8c6b0" />
    </linearGradient>
  </defs>
  <g transform="translate(1 6) rotate(24)">
    <path d="M1 2 C-13 -18 -9 -48 7 -62 C11 -40 9 -16 1 2 Z" fill="#9c8a76" opacity="0.4" />
    <path d="M0 0 C-14 -20 -10 -48 6 -62 C10 -40 8 -16 0 0 Z" fill="url(#{id}-feather)" />
    <path
      d="M-6 -20 L1 -26 M-8 -32 L2 -38 M-6 -44 L3 -50 M5 -18 L1 -24 M6 -32 L2 -36"
      stroke="#c4b29c"
      stroke-width="1"
    />
    <path d="M0 0 C1 -20 3 -40 6 -62" stroke="#8c2f5c" stroke-width="2" fill="none" />
    <path d="M0 0 L-1 9" stroke="#2a1a24" stroke-width="2.5" stroke-linecap="round" />
  </g>
  <Thumb x={-3} y={-1} />
{/if}
