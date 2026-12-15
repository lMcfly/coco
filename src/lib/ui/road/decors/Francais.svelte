<script lang="ts">
  // Français (2.5D) : tour Eiffel, plume et encrier, croissant, lettres en bois, macarons.
  let { kind }: { kind: number } = $props();
  const id = $props.id();
  const TILES: readonly (readonly [number, number, string, number])[] = [
    [14, 62, 'A', -6],
    [40, 66, 'B', 4],
    [62, 58, 'C', -3],
  ];
  const MACARONS: readonly (readonly [number, string, string])[] = [
    [0, '#f7a8c4', '#d9688f'],
    [1, '#a8e6cf', '#4fb38a'],
    [2, '#c7b4f2', '#8a6ad6'],
  ];
</script>

<defs>
  <linearGradient id="{id}-iron" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#c79a6e" />
    <stop offset="1" stop-color="#7a5236" />
  </linearGradient>
  <linearGradient id="{id}-ink" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#6d82e0" />
    <stop offset="1" stop-color="#1b2a72" />
  </linearGradient>
  <linearGradient id="{id}-crust" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ffd58a" />
    <stop offset="1" stop-color="#c8792a" />
  </linearGradient>
  <linearGradient id="{id}-wood" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#f7e2bd" />
    <stop offset="1" stop-color="#d1aa6c" />
  </linearGradient>
</defs>

<ellipse cx="50" cy="92" rx="30" ry="6" fill="rgb(60 20 40 / 16%)" />
{#if kind === 0}
  <!-- tour Eiffel -->
  <path d="M50 2 L44 30 H56 Z" fill="url(#{id}-iron)" />
  <path d="M42 30 H58 L64 56 H36 Z" fill="url(#{id}-iron)" />
  <path d="M34 56 H66 L84 90 H66 Q50 70 34 90 H16 Z" fill="url(#{id}-iron)" />
  <rect x="40" y="28" width="20" height="4" fill="#5e3e28" />
  <rect x="32" y="54" width="36" height="5" fill="#5e3e28" />
  <path
    d="M44 36 L56 50 M56 36 L44 50 M40 62 L60 62 M24 80 L40 66 M76 80 L60 66"
    stroke="#5e3e28"
    stroke-width="1.5"
  />
  <path d="M47 8 L44 28" stroke="#fff" stroke-width="1.5" opacity="0.5" />
{:else if kind === 1}
  <!-- plume et encrier -->
  <path d="M60 50 Q70 20 88 6 Q84 30 66 52 Z" fill="#fff" stroke="#e7c6d6" stroke-width="1.5" />
  <path d="M62 52 Q74 26 86 9" stroke="#c06a92" stroke-width="1.5" fill="none" />
  <path d="M28 54 H64 L70 86 Q70 92 62 92 H30 Q22 92 22 86 Z" fill="url(#{id}-ink)" />
  <rect x="36" y="44" width="20" height="10" rx="2" fill="#2b3f9e" />
  <ellipse cx="46" cy="44" rx="10" ry="3" fill="#121c52" />
  <path
    d="M28 60 Q26 74 28 84"
    stroke="#fff"
    stroke-width="3"
    stroke-linecap="round"
    fill="none"
    opacity="0.5"
  />
  <path d="M58 52 L52 46" stroke="#8c2f5c" stroke-width="2.5" stroke-linecap="round" />
{:else if kind === 2}
  <!-- croissant -->
  <path d="M14 70 Q16 54 30 56 L38 76 Q24 84 14 70 Z" fill="url(#{id}-crust)" />
  <path d="M86 70 Q84 54 70 56 L62 76 Q76 84 86 70 Z" fill="url(#{id}-crust)" />
  <path d="M28 58 Q34 44 46 46 L50 78 Q38 80 34 76 Z" fill="url(#{id}-crust)" />
  <path d="M72 58 Q66 44 54 46 L50 78 Q62 80 66 76 Z" fill="url(#{id}-crust)" />
  <path d="M42 48 Q50 36 58 48 L56 78 H44 Z" fill="url(#{id}-crust)" />
  <path
    d="M46 52 Q50 46 54 52 M34 60 Q38 56 42 60 M58 60 Q62 56 66 60"
    stroke="#fff3d6"
    stroke-width="2"
    fill="none"
    stroke-linecap="round"
  />
{:else if kind === 3}
  <!-- lettres en bois -->
  {#each TILES as [x, y, letter, tilt] (letter)}
    <g transform="rotate({tilt} {x + 12} {y + 12})">
      <path d="M{x + 24} {y} l5 -3 v24 l-5 3 Z" fill="#a8803f" />
      <path d="M{x} {y} l5 -3 h24 l-5 3 Z" fill="#fff3da" />
      <rect {x} {y} width="24" height="24" rx="2" fill="url(#{id}-wood)" />
      <text
        x={x + 12}
        y={y + 18}
        text-anchor="middle"
        font-size="16"
        font-weight="800"
        fill="#2b3f9e"
      >
        {letter}
      </text>
    </g>
  {/each}
{:else}
  <!-- macarons -->
  {#each MACARONS as [k, light, dark] (k)}
    <g transform="translate(0 {-k * 20})">
      <ellipse cx="50" cy="84" rx="26" ry="8" fill={dark} />
      <ellipse cx="50" cy="80" rx="26" ry="8" fill={light} />
      <rect x="25" y="74" width="50" height="5" fill="#fff6ec" />
      <ellipse cx="50" cy="72" rx="26" ry="8" fill={dark} />
      <ellipse cx="50" cy="69" rx="26" ry="8" fill={light} />
      <path
        d="M32 67 Q40 64 50 64"
        stroke="#fff"
        stroke-width="2"
        stroke-linecap="round"
        fill="none"
        opacity="0.6"
      />
    </g>
  {/each}
{/if}
