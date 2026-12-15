<script lang="ts">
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
  <path d="M96 158 H104 L110 186 L100 197 L90 186 Z" fill="url(#{id}-silk)" />
  <path d="M93 148 H107 L104 158 H96 Z" fill="#163d86" />
  <path d="M95 149 H103 L101 156 H97 Z" fill="#4d8cf0" opacity="0.6" />
  <g stroke="#f7c331" stroke-width="2.2" opacity="0.9">
    <path d="M95 168 L106 174" />
    <path d="M93 178 L108 185" />
  </g>
  <path d="M99 160 L97 190" stroke="#fff" stroke-width="1.5" opacity="0.25" />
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
