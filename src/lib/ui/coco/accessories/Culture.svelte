<script lang="ts">
  import ContactShadow from './ContactShadow.svelte';
  import type { Part } from './types';
  let { part }: { part: Part } = $props();
  const id = $props.id();
</script>

{#if part === 'head'}
  <defs>
    <radialGradient id="{id}-glass" cx="38%" cy="32%" r="75%">
      <stop offset="0" stop-color="#ffffff" />
      <stop offset="0.35" stop-color="#fff6b8" />
      <stop offset="1" stop-color="#f2c21b" />
    </radialGradient>
    <radialGradient id="{id}-halo" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#fff3a0" stop-opacity="0.8" />
      <stop offset="1" stop-color="#fff3a0" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="{id}-screw" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#7d7d82" />
      <stop offset="0.45" stop-color="#e6e6ea" />
      <stop offset="1" stop-color="#5c5c62" />
    </linearGradient>
  </defs>
  <ContactShadow cy={50} rx={12} ry={4} opacity={0.4} />
  <path
    d="M100 46 c-7 -2 -7 -6 0 -6 c7 0 7 -4 0 -6 c-7 -2 -7 -6 0 -6 c7 0 7 -4 0 -6"
    fill="none"
    stroke="url(#{id}-screw)"
    stroke-width="3"
    stroke-linecap="round"
  />
  <ellipse cx="100" cy="46" rx="7" ry="3" fill="url(#{id}-screw)" />
  <g class="bulb" transform="translate(0 -12)">
    <circle cx="100" cy="2" r="34" fill="url(#{id}-halo)" />
    <path
      d="M100 -16 a19 19 0 0 1 11 34.5 v7 h-22 v-7 a19 19 0 0 1 11 -34.5 Z"
      fill="url(#{id}-glass)"
      stroke="#d9a400"
      stroke-width="2"
    />
    <path
      d="M94 16 Q97 6 100 14 Q103 6 106 16"
      fill="none"
      stroke="#e08a00"
      stroke-width="2"
      stroke-linecap="round"
    />
    <ellipse
      cx="93"
      cy="-6"
      rx="4"
      ry="7"
      fill="#fff"
      opacity="0.85"
      transform="rotate(25 93 -6)"
    />
    <rect x="89" y="25" width="22" height="11" rx="3" fill="url(#{id}-screw)" />
    <path d="M89 29 H111 M89 33 H111" stroke="#55555b" stroke-width="1.2" />
  </g>
{/if}

<style>
  .bulb {
    animation: glow 2.4s var(--ease-in-out) infinite alternate;
  }
  @keyframes glow {
    from {
      opacity: 0.88;
    }
    to {
      opacity: 1;
    }
  }
</style>
