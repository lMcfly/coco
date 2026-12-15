<script lang="ts">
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
  <ellipse cx="100" cy="55" rx="61" ry="10" fill="#7d5e2e" />
  <ellipse cx="100" cy="52" rx="61" ry="10" fill="url(#{id}-brim)" />
  <path d="M58 52 Q58 2 100 2 Q142 2 142 52 Z" fill="url(#{id}-cork)" />
  <path
    d="M100 3 V50 M79 8 Q72 30 74 50 M121 8 Q128 30 126 50"
    stroke="#b8975e"
    stroke-width="2"
    fill="none"
  />
  <path d="M58 42 Q100 50 142 42 V50 Q100 58 58 50 Z" fill="#6b4a1f" />
  <ellipse cx="84" cy="16" rx="13" ry="6" fill="#fff" opacity="0.3" transform="rotate(-25 84 16)" />
{:else if part === 'hand'}
  <defs>
    <linearGradient id="{id}-brass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffe08a" />
      <stop offset="0.5" stop-color="#c8902a" />
      <stop offset="1" stop-color="#7a5212" />
    </linearGradient>
  </defs>
  <g transform="translate(7 13)">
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
{/if}
