<script lang="ts">
  import type { Part } from './types';
  let { part }: { part: Part } = $props();
  const id = $props.id();
</script>

{#if part === 'back'}
  <path
    d="M30 104 Q30 16 100 16 Q170 16 170 104"
    fill="none"
    stroke="#a8285e"
    stroke-width="11"
    stroke-linecap="round"
  />
  <path
    d="M30 104 Q30 16 100 16 Q170 16 170 104"
    fill="none"
    stroke="#ff5c9f"
    stroke-width="8"
    stroke-linecap="round"
  />
  <path
    d="M40 70 Q48 26 100 22"
    fill="none"
    stroke="#ffc2dc"
    stroke-width="2.5"
    stroke-linecap="round"
    opacity="0.8"
  />
{:else if part === 'head'}
  <defs>
    <linearGradient id="{id}-cup" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#9ff5ea" />
      <stop offset="0.5" stop-color="#3de0d0" />
      <stop offset="1" stop-color="#138a80" />
    </linearGradient>
  </defs>
  {#each [18, 162] as x (x)}
    <rect x={x + 2} y="90" width="20" height="38" rx="10" fill="#0e5f58" />
    <rect {x} y="87" width="20" height="38" rx="10" fill="url(#{id}-cup)" />
    <rect x={x + 4} y="92" width="4" height="22" rx="2" fill="#fff" opacity="0.55" />
  {/each}
{:else if part === 'face'}
  <defs>
    <linearGradient id="{id}-shade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4b3d78" />
      <stop offset="1" stop-color="#0c0818" />
    </linearGradient>
  </defs>
  <g>
    <rect x="61" y="87" width="34" height="26" rx="11" fill="#0c0818" />
    <rect x="105" y="87" width="34" height="26" rx="11" fill="#0c0818" />
    <rect x="63" y="89" width="30" height="22" rx="9" fill="url(#{id}-shade)" />
    <rect x="107" y="89" width="30" height="22" rx="9" fill="url(#{id}-shade)" />
    <path d="M95 97 H105" stroke="#0c0818" stroke-width="4" />
    <path
      d="M67 104 L80 91 M71 108 L84 95 M111 104 L124 91 M115 108 L128 95"
      stroke="#fff"
      stroke-width="2.5"
      stroke-linecap="round"
      opacity="0.35"
    />
  </g>
{/if}
