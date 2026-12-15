<script lang="ts">
  // Finance (2.5D) : tirelire, pile de pièces, lingots, coffre-fort, graphique qui monte.
  let { kind }: { kind: number } = $props();
  const id = $props.id();
  type Pair = readonly [number, number];
  const INGOTS: readonly Pair[] = [
    [14, 74],
    [52, 74],
    [33, 54],
  ];
  const BARS: readonly Pair[] = [
    [16, 62],
    [38, 46],
    [60, 28],
  ];
</script>

<defs>
  <radialGradient id="{id}-pig" cx="35%" cy="30%" r="75%">
    <stop offset="0" stop-color="#ffd3e0" />
    <stop offset="1" stop-color="#e2799b" />
  </radialGradient>
  <linearGradient id="{id}-gold" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fff1a6" />
    <stop offset="0.5" stop-color="#f2c230" />
    <stop offset="1" stop-color="#b9800f" />
  </linearGradient>
  <linearGradient id="{id}-steel" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#e9eef2" />
    <stop offset="1" stop-color="#8c99a6" />
  </linearGradient>
  <linearGradient id="{id}-green" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#5fd39a" />
    <stop offset="1" stop-color="#0b7a4b" />
  </linearGradient>
</defs>

<ellipse cx="50" cy="92" rx="32" ry="6" fill="rgb(10 50 30 / 18%)" />
{#if kind === 0}
  <!-- tirelire -->
  <ellipse cx="50" cy="12" rx="8" ry="3" fill="#b9800f" />
  <rect x="42" y="6" width="16" height="6" fill="url(#{id}-gold)" />
  <ellipse cx="50" cy="6" rx="8" ry="3" fill="#fff1a6" />
  <path
    d="M30 80 V90 M44 82 V91 M60 82 V91 M72 80 V89"
    stroke="#c9607f"
    stroke-width="7"
    stroke-linecap="round"
  />
  <ellipse cx="50" cy="58" rx="36" ry="28" fill="url(#{id}-pig)" />
  <path d="M30 36 L26 22 L40 32 Z" fill="#e2799b" />
  <ellipse cx="84" cy="58" rx="7" ry="9" fill="#f2a0b8" />
  <circle cx="82" cy="55" r="1.6" fill="#9c3d5c" />
  <circle cx="82" cy="61" r="1.6" fill="#9c3d5c" />
  <circle cx="68" cy="48" r="2.5" fill="#3a1d28" />
  <rect x="42" y="31" width="16" height="3.5" rx="1.5" fill="#9c3d5c" />
  <path
    d="M24 50 Q30 38 44 34"
    stroke="#fff"
    stroke-width="3"
    stroke-linecap="round"
    fill="none"
    opacity="0.6"
  />
{:else if kind === 1}
  <!-- pile de pièces -->
  {#each [0, 1, 2, 3, 4] as k (k)}
    <g transform="translate({k % 2 ? 2 : -2} {-k * 11})">
      <path d="M24 80 V86 A26 8 0 0 0 76 86 V80 Z" fill="#b9800f" />
      <ellipse cx="50" cy="80" rx="26" ry="8" fill="url(#{id}-gold)" />
      <ellipse cx="50" cy="80" rx="18" ry="5" fill="none" stroke="#c9900f" stroke-width="1.5" />
    </g>
  {/each}
  <path
    d="M30 30 Q38 26 48 26"
    stroke="#fff"
    stroke-width="2.5"
    stroke-linecap="round"
    fill="none"
    opacity="0.7"
  />
{:else if kind === 2}
  <!-- lingots -->
  {#each INGOTS as [x, y] (x)}
    <g transform="translate({x} {y})">
      <path d="M4 0 H30 L34 16 H0 Z" fill="url(#{id}-gold)" />
      <path d="M30 0 L38 -4 L42 12 L34 16 Z" fill="#a8700c" />
      <path d="M4 0 L12 -4 H38 L30 0 Z" fill="#fff1a6" />
      <path d="M8 5 H24" stroke="#fff" stroke-width="2" opacity="0.6" stroke-linecap="round" />
    </g>
  {/each}
{:else if kind === 3}
  <!-- coffre-fort -->
  <path d="M78 26 L88 20 V82 L78 90 Z" fill="#5d6873" />
  <path d="M18 26 L28 20 H88 L78 26 Z" fill="#f4f7f9" />
  <rect x="18" y="26" width="60" height="64" rx="5" fill="url(#{id}-steel)" />
  <rect x="24" y="32" width="48" height="52" rx="3" fill="none" stroke="#7d8996" stroke-width="2" />
  <circle cx="48" cy="56" r="12" fill="#d5dce2" stroke="#5d6873" stroke-width="2.5" />
  <path d="M48 46 V50 M48 62 V66 M38 56 H42 M54 56 H58" stroke="#5d6873" stroke-width="2" />
  <circle cx="48" cy="56" r="3" fill="#0b7a4b" />
  <rect x="64" y="50" width="4" height="14" rx="2" fill="#c9a227" />
  <path d="M22 32 V82" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity="0.6" />
{:else}
  <!-- graphique qui monte -->
  {#each BARS as [x, top] (x)}
    <path d="M{x + 16} {top} L{x + 22} {top - 4} V86 L{x + 16} 90 Z" fill="#075a37" />
    <path d="M{x} {top} L{x + 6} {top - 4} H{x + 22} L{x + 16} {top} Z" fill="#9ae8c1" />
    <rect {x} y={top} width="16" height={90 - top} fill="url(#{id}-green)" />
  {/each}
  <path
    d="M14 52 L38 38 L52 44 L82 14"
    stroke="#c9a227"
    stroke-width="4.5"
    fill="none"
    stroke-linecap="round"
    stroke-linejoin="round"
  />
  <path
    d="M70 13 L84 12 L82 26"
    stroke="#c9a227"
    stroke-width="4.5"
    fill="none"
    stroke-linecap="round"
    stroke-linejoin="round"
  />
{/if}
