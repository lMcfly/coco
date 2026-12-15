<script lang="ts">
  let { kind }: { kind: number } = $props();
  const id = $props.id();
  const BARS: [number, number][] = [
    [8, 50],
    [40, 50],
    [24, 28],
  ];
</script>

<defs>
  <linearGradient id="{id}-steel" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#e3ebe7" />
    <stop offset="1" stop-color="#7f938a" />
  </linearGradient>
  <linearGradient id="{id}-gold" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#ffeb9c" />
    <stop offset="1" stop-color="#c48416" />
  </linearGradient>
  <radialGradient id="{id}-pig" cx="35%" cy="30%" r="80%">
    <stop offset="0" stop-color="#ffd6e0" />
    <stop offset="1" stop-color="#e0849c" />
  </radialGradient>
</defs>
{#if kind === 0}
  <!-- coffre-fort -->
  <rect x="10" y="10" width="60" height="60" rx="8" fill="url(#{id}-steel)" />
  <rect x="16" y="16" width="48" height="48" rx="5" fill="none" stroke="#5f726a" stroke-width="2" />
  <circle cx="40" cy="40" r="12" fill="#d0dbd5" stroke="#5f726a" stroke-width="3" />
  <path
    d="M40 30 V36 M40 44 V50 M30 40 H36 M44 40 H50"
    stroke="#5f726a"
    stroke-width="2.5"
    stroke-linecap="round"
  />
{:else if kind === 1}
  <!-- courbe boursière -->
  <path d="M8 70 H74 M8 70 V8" stroke="#0f2e24" stroke-width="2.5" opacity="0.5" />
  <path
    d="M10 62 L26 48 L38 54 L54 30 L70 18"
    fill="none"
    stroke="#0b7a4b"
    stroke-width="5"
    stroke-linecap="round"
    stroke-linejoin="round"
  />
  <path
    d="M62 16 L72 16 L72 26"
    fill="none"
    stroke="#0b7a4b"
    stroke-width="5"
    stroke-linecap="round"
    stroke-linejoin="round"
  />
{:else if kind === 2}
  <!-- lingots -->
  {#each BARS as [x, y] (`${x}-${y}`)}
    <path d="M{x + 6} {y} H{x + 28} L{x + 34} {y + 18} H{x} Z" fill="url(#{id}-gold)" />
    <path d="M{x + 6} {y} H{x + 28} L{x + 26} {y + 5} H{x + 8} Z" fill="#fff2b8" opacity="0.7" />
  {/each}
{:else}
  <!-- tirelire -->
  <ellipse cx="40" cy="44" rx="30" ry="22" fill="url(#{id}-pig)" />
  <path d="M26 26 L30 14 L38 24 Z" fill="#e0849c" />
  <ellipse cx="68" cy="44" rx="6" ry="7" fill="#e0849c" />
  <circle cx="56" cy="38" r="2.5" fill="#4a2030" />
  <rect x="32" y="22" width="14" height="3" rx="1.5" fill="#4a2030" />
  <path
    d="M22 62 V70 M34 64 V72 M48 64 V72 M58 62 V70"
    stroke="#c9677f"
    stroke-width="5"
    stroke-linecap="round"
  />
{/if}
