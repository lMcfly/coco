<script lang="ts">
  import ContactShadow from './ContactShadow.svelte';
  import type { Part } from './types';
  let { part }: { part: Part } = $props();
  const id = $props.id();
</script>

{#if part === 'body'}
  <defs>
    <linearGradient id="{id}-silk" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#173f8c" />
      <stop offset="0.45" stop-color="#3a78e0" />
      <stop offset="1" stop-color="#12306e" />
    </linearGradient>
  </defs>
  <ContactShadow cy={170} rx={26} ry={6} opacity={0.35} />
  <g transform="translate(100 164)">
    <path d="M-4 -4 L-28 -14 Q-33 0 -28 14 L-4 4 Z" fill="url(#{id}-silk)" />
    <path d="M4 -4 L28 -14 Q33 0 28 14 L4 4 Z" fill="url(#{id}-silk)" />
    <g fill="#f7c331" opacity="0.9">
      <circle cx="-20" cy="-4" r="1.8" /><circle cx="-14" cy="5" r="1.8" />
      <circle cx="20" cy="-4" r="1.8" /><circle cx="14" cy="5" r="1.8" />
    </g>
    <path d="M-26 -10 Q-18 -9 -8 -4" stroke="#fff" stroke-width="1.6" opacity="0.35" fill="none" />
    <rect x="-6" y="-7" width="12" height="14" rx="4" fill="#163d86" />
    <rect x="-4" y="-5" width="5" height="5" rx="2" fill="#4d8cf0" opacity="0.6" />
  </g>
{:else if part === 'face'}
  <defs>
    <linearGradient id="{id}-frame" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#7a4b22" />
      <stop offset="1" stop-color="#2e1a08" />
    </linearGradient>
    <linearGradient id="{id}-lens" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.45" />
      <stop offset="0.5" stop-color="#ffffff" stop-opacity="0.05" />
      <stop offset="1" stop-color="#bfe3ff" stop-opacity="0.25" />
    </linearGradient>
  </defs>
  <g stroke="url(#{id}-frame)" stroke-width="3.5">
    <circle cx="78" cy="100" r="13" fill="url(#{id}-lens)" />
    <circle cx="122" cy="100" r="13" fill="url(#{id}-lens)" />
    <path d="M91 99 Q100 93 109 99" fill="none" />
  </g>
  <path
    d="M70 93 l6 -3 M114 93 l6 -3"
    stroke="#fff"
    stroke-width="2"
    stroke-linecap="round"
    opacity="0.8"
  />
{/if}
