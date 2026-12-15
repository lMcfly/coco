<script lang="ts">
  // Culture générale (2.5D) : colonne antique, chevalet, masques de théâtre, livres, amphore.
  let { kind }: { kind: number } = $props();
  const id = $props.id();
  const BOOKS: readonly (readonly [number, number, string, number])[] = [
    [16, 74, '#6a3fc8', 66],
    [22, 60, '#f2b705', 56],
    [14, 46, '#1fa598', 62],
  ];
</script>

<defs>
  <linearGradient id="{id}-marble" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#ffffff" />
    <stop offset="0.6" stop-color="#e6e1f2" />
    <stop offset="1" stop-color="#b5abd0" />
  </linearGradient>
  <linearGradient id="{id}-gold" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fff1a6" />
    <stop offset="1" stop-color="#d49a06" />
  </linearGradient>
  <linearGradient id="{id}-purple" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#a989f0" />
    <stop offset="1" stop-color="#5a32b4" />
  </linearGradient>
  <radialGradient id="{id}-clay" cx="35%" cy="35%" r="75%">
    <stop offset="0" stop-color="#f2a56b" />
    <stop offset="1" stop-color="#a64e1e" />
  </radialGradient>
</defs>

<ellipse cx="50" cy="92" rx="30" ry="6" fill="rgb(40 20 80 / 16%)" />
{#if kind === 0}
  <!-- colonne -->
  <rect x="26" y="82" width="48" height="9" rx="2" fill="#cfc6e4" />
  <rect x="30" y="76" width="40" height="7" rx="2" fill="url(#{id}-marble)" />
  <rect x="34" y="22" width="32" height="54" fill="url(#{id}-marble)" />
  <path d="M40 24 V74 M46 24 V74 M52 24 V74 M58 24 V74" stroke="#c9bfe0" stroke-width="2" />
  <path d="M26 12 H74 V18 Q70 24 64 22 H36 Q30 24 26 18 Z" fill="url(#{id}-marble)" />
  <circle cx="31" cy="18" r="4" fill="none" stroke="#c9bfe0" stroke-width="2" />
  <circle cx="69" cy="18" r="4" fill="none" stroke="#c9bfe0" stroke-width="2" />
  <rect x="22" y="8" width="56" height="5" rx="1" fill="#f2eefb" />
{:else if kind === 1}
  <!-- chevalet -->
  <path
    d="M34 30 L22 90 M66 30 L78 90 M50 30 V84"
    stroke="#9a6430"
    stroke-width="5"
    stroke-linecap="round"
  />
  <rect
    x="22"
    y="16"
    width="56"
    height="44"
    rx="2"
    fill="#fffaf0"
    stroke="#c78b4b"
    stroke-width="3"
  />
  <rect x="27" y="21" width="46" height="34" fill="#cfe6ff" />
  <path d="M27 55 L40 40 L50 48 L60 36 L73 50 V55 Z" fill="#5c9a5a" />
  <circle cx="62" cy="28" r="5" fill="#f2b705" />
  <path
    d="M30 24 Q36 22 44 23"
    stroke="#fff"
    stroke-width="2"
    stroke-linecap="round"
    opacity="0.8"
    fill="none"
  />
  <rect x="20" y="60" width="60" height="5" rx="2" fill="#b07a3e" />
{:else if kind === 2}
  <!-- masques -->
  <g transform="rotate(14 62 50)">
    <path d="M44 24 Q62 18 80 24 Q82 52 62 66 Q42 52 44 24 Z" fill="url(#{id}-purple)" />
    <path
      d="M52 36 Q56 33 59 36 M66 36 Q70 33 73 36"
      stroke="#2a1660"
      stroke-width="3"
      fill="none"
      stroke-linecap="round"
    />
    <path
      d="M54 52 Q62 46 70 52"
      stroke="#2a1660"
      stroke-width="3"
      fill="none"
      stroke-linecap="round"
    />
  </g>
  <g transform="rotate(-12 38 52)">
    <path d="M20 30 Q38 24 56 30 Q58 58 38 74 Q18 58 20 30 Z" fill="url(#{id}-gold)" />
    <path
      d="M27 41 Q31 37 35 41 M42 41 Q46 37 50 41"
      stroke="#6b4300"
      stroke-width="3"
      fill="none"
      stroke-linecap="round"
    />
    <path
      d="M29 53 Q38 62 47 53"
      stroke="#6b4300"
      stroke-width="3"
      fill="none"
      stroke-linecap="round"
    />
    <path
      d="M24 34 Q30 30 38 30"
      stroke="#fff"
      stroke-width="2.5"
      fill="none"
      opacity="0.7"
      stroke-linecap="round"
    />
  </g>
  <path
    d="M40 74 Q46 84 40 90 M60 66 Q66 78 60 88"
    stroke="#f2b705"
    stroke-width="2.5"
    fill="none"
  />
{:else if kind === 3}
  <!-- pile de livres -->
  {#each BOOKS as [x, y, color, w] (y)}
    <rect {x} {y} width={w} height="13" rx="2" fill={color} />
    <rect x={x + w - 6} y={y + 2} width="5" height="9" fill="#fffaf0" />
    <path
      d="M{x + 4} {y + 4} H{x + w - 12}"
      stroke="#fff"
      stroke-width="2"
      opacity="0.45"
      stroke-linecap="round"
    />
  {/each}
  <path d="M38 46 L46 20 L52 24 L44 46 Z" fill="#e6533c" />
{:else}
  <!-- amphore -->
  <path d="M36 22 Q22 24 26 40 M64 22 Q78 24 74 40" stroke="#a64e1e" stroke-width="4" fill="none" />
  <path
    d="M40 14 H60 V24 Q80 40 70 70 Q64 88 50 90 Q36 88 30 70 Q20 40 40 24 Z"
    fill="url(#{id}-clay)"
  />
  <path d="M27 50 Q50 56 73 50 L72 58 Q50 64 28 58 Z" fill="#2a1a12" />
  <path
    d="M34 54 L38 58 M44 56 L48 60 M54 56 L58 60 M64 55 L68 58"
    stroke="#f2a56b"
    stroke-width="2"
  />
  <ellipse cx="50" cy="14" rx="11" ry="3" fill="#7a3510" />
  <path
    d="M34 36 Q30 50 34 66"
    stroke="#fff"
    stroke-width="3"
    stroke-linecap="round"
    fill="none"
    opacity="0.45"
  />
{/if}
