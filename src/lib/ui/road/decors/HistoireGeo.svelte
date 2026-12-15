<script lang="ts">
  let { kind }: { kind: number } = $props();
  const id = $props.id();
</script>

<defs>
  <linearGradient id="{id}-paper" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fff4d8" />
    <stop offset="1" stop-color="#d8bc84" />
  </linearGradient>
  <linearGradient id="{id}-marble" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#fffbf2" />
    <stop offset="1" stop-color="#c9b994" />
  </linearGradient>
</defs>
{#if kind === 0}
  <path
    d="M8 14 Q24 8 40 14 Q56 20 72 14 V66 Q56 72 40 66 Q24 60 8 66 Z"
    fill="url(#{id}-paper)"
    stroke="#9a7a44"
    stroke-width="2"
  />
  <path
    d="M16 56 Q28 40 40 46 Q50 50 56 30"
    fill="none"
    stroke="#9a4a1c"
    stroke-width="2.5"
    stroke-dasharray="3 4"
  />
  <path d="M52 24 L62 34 M62 24 L52 34" stroke="#c8102e" stroke-width="4" stroke-linecap="round" />
{:else if kind === 1}
  <rect x="22" y="8" width="36" height="8" rx="2" fill="url(#{id}-marble)" />
  <rect x="26" y="16" width="28" height="52" fill="url(#{id}-marble)" />
  <path d="M32 18 V66 M40 18 V66 M48 18 V66" stroke="#b8a780" stroke-width="2" />
  <rect x="20" y="68" width="40" height="8" rx="2" fill="url(#{id}-marble)" />
{:else if kind === 2}
  <path d="M2 74 L30 22 L58 74 Z" fill="#5c7a3a" />
  <path d="M30 22 L38 37 L32 34 L26 38 L22 37 Z" fill="#fff" />
  <path d="M34 74 L56 36 L78 74 Z" fill="#46602a" />
  <path d="M56 36 L62 47 L56 45 L50 47 Z" fill="#fff" />
{:else}
  <circle cx="40" cy="40" r="30" fill="#fff4d8" stroke="#9a7a44" stroke-width="3" />
  <path d="M40 12 L46 40 L40 68 L34 40 Z" fill="#9a4a1c" />
  <path d="M12 40 L40 34 L68 40 L40 46 Z" fill="#5c7a3a" />
  <circle cx="40" cy="40" r="4" fill="#9a7a44" />
{/if}
