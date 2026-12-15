<script lang="ts">
  let { kind }: { kind: number } = $props();
  const id = $props.id();
</script>

<defs>
  <linearGradient id="{id}-pad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#6a5aa8" />
    <stop offset="1" stop-color="#2a2148" />
  </linearGradient>
</defs>
{#if kind === 0}
  <rect
    x="10"
    y="30"
    width="60"
    height="40"
    rx="4"
    fill="#1b1530"
    stroke="#c3b8e0"
    stroke-width="2"
  />
  <path d="M8 18 L70 8 L72 22 L10 32 Z" fill="#f6f2ff" />
  <path d="M20 16 L26 28 M36 13 L42 25 M52 11 L58 22" stroke="#1b1530" stroke-width="5" />
{:else if kind === 1}
  <path
    d="M26 56 V14 L60 8 V48"
    fill="none"
    stroke="#3de0d0"
    stroke-width="5"
    stroke-linejoin="round"
  />
  <ellipse cx="20" cy="58" rx="10" ry="8" fill="#3de0d0" />
  <ellipse cx="54" cy="50" rx="10" ry="8" fill="#3de0d0" />
{:else if kind === 2}
  <path
    d="M14 30 H66 Q76 30 74 46 L70 62 Q68 70 60 66 L50 56 H30 L20 66 Q12 70 10 62 L6 46 Q4 30 14 30 Z"
    fill="url(#{id}-pad)"
  />
  <path d="M22 40 V50 M17 45 H27" stroke="#3de0d0" stroke-width="4" stroke-linecap="round" />
  <circle cx="54" cy="42" r="3.5" fill="#ff5c9f" />
  <circle cx="61" cy="49" r="3.5" fill="#f7c331" />
{:else}
  <path d="M40 6 L48 30 L72 30 L52 44 L60 70 L40 54 L20 70 L28 44 L8 30 L32 30 Z" fill="#f7c331" />
  <circle cx="66" cy="12" r="4" fill="#ff5c9f" />
  <circle cx="12" cy="62" r="3" fill="#3de0d0" />
{/if}
