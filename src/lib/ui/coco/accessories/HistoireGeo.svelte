<script lang="ts">
  import ContactShadow from './ContactShadow.svelte';
  import Thumb from './Thumb.svelte';
  import type { Part } from './types';
  let { part }: { part: Part } = $props();
  const id = $props.id();
</script>

{#if part === 'head'}
  <defs>
    <radialGradient id="{id}-cork" cx="35%" cy="25%" r="85%">
      <stop offset="0" stop-color="#fbeccb" />
      <stop offset="0.55" stop-color="#d9bc82" />
      <stop offset="1" stop-color="#9c7a44" />
    </radialGradient>
    <linearGradient id="{id}-brim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e8d2a0" />
      <stop offset="1" stop-color="#9c7a44" />
    </linearGradient>
  </defs>
  <ContactShadow cy={68} rx={56} ry={9} />
  <g transform="rotate(8 100 54)">
    <path d="M34 58 Q38 68 100 70 Q162 68 166 58 Q160 49 100 48 Q40 49 34 58 Z" fill="#7d5e2e" />
    <path
      d="M34 55 Q38 46 100 45 Q162 46 166 55 Q160 63 100 64 Q40 63 34 55 Z"
      fill="url(#{id}-brim)"
    />
    <path d="M57 54 Q56 0 100 0 Q144 0 143 54 Q100 60 57 54 Z" fill="url(#{id}-cork)" />
    <path
      d="M100 1 V56 M79 6 Q71 30 74 55 M121 6 Q129 30 126 55"
      stroke="#b8975e"
      stroke-width="2"
      fill="none"
    />
    <path d="M57 44 Q100 52 143 44 V53 Q100 61 57 53 Z" fill="#6b4a1f" />
    <circle cx="100" cy="0" r="4" fill="#b8975e" />
    <ellipse
      cx="82"
      cy="15"
      rx="13"
      ry="6"
      fill="#fff"
      opacity="0.3"
      transform="rotate(-25 82 15)"
    />
  </g>
{:else if part === 'hand'}
  <defs>
    <linearGradient id="{id}-brass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffe08a" />
      <stop offset="0.5" stop-color="#c8902a" />
      <stop offset="1" stop-color="#7a5212" />
    </linearGradient>
  </defs>
  <g transform="translate(9 9)">
    <circle cx="1.5" cy="2" r="15" fill="#5c3a0c" />
    <circle r="15" fill="url(#{id}-brass)" />
    <circle r="11" fill="#fbf6e8" />
    <path d="M0 -9 L3.5 0 H-3.5 Z" fill="#e0283c" />
    <path d="M0 9 L3.5 0 H-3.5 Z" fill="#46526b" />
    <circle r="1.8" fill="#c8902a" />
    <ellipse
      cx="-4"
      cy="-5"
      rx="4"
      ry="2"
      fill="#fff"
      opacity="0.7"
      transform="rotate(-30 -4 -5)"
    />
  </g>
  <Thumb x={-1} y={-2} />
{/if}
