<script lang="ts">
  let { kind }: { kind: number } = $props();
  const id = $props.id();
</script>

<defs>
  <linearGradient id="{id}-red" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#ff5a6e" />
    <stop offset="1" stop-color="#9c0c24" />
  </linearGradient>
  <linearGradient id="{id}-stone" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#e8dcc0" />
    <stop offset="1" stop-color="#a89470" />
  </linearGradient>
</defs>
{#if kind === 0}
  <!-- bus à impériale -->
  <rect x="6" y="18" width="68" height="46" rx="8" fill="url(#{id}-red)" />
  <rect x="12" y="24" width="56" height="12" rx="3" fill="#cfe6ff" />
  <rect x="12" y="42" width="40" height="11" rx="3" fill="#cfe6ff" />
  <path d="M32 24 V36 M50 24 V36 M26 42 V53" stroke="#9c0c24" stroke-width="2" />
  <circle cx="22" cy="66" r="7" fill="#2a2522" />
  <circle cx="58" cy="66" r="7" fill="#2a2522" />
  <circle cx="22" cy="66" r="2.5" fill="#bbb" />
  <circle cx="58" cy="66" r="2.5" fill="#bbb" />
{:else if kind === 1}
  <!-- cabine téléphonique -->
  <rect x="24" y="8" width="32" height="66" rx="4" fill="url(#{id}-red)" />
  <path d="M22 10 Q40 0 58 10" fill="#c8102e" />
  <rect x="29" y="20" width="22" height="40" rx="2" fill="#cfe6ff" />
  <path d="M29 33 H51 M29 46 H51 M40 20 V60" stroke="#9c0c24" stroke-width="2" />
{:else if kind === 2}
  <!-- tour de l'horloge -->
  <rect x="28" y="22" width="24" height="56" fill="url(#{id}-stone)" />
  <path d="M26 22 L40 0 L54 22 Z" fill="#6e5a3a" />
  <circle cx="40" cy="34" r="9" fill="#fffbea" stroke="#6e5a3a" stroke-width="2" />
  <path d="M40 34 V28 M40 34 L44 36" stroke="#2a2522" stroke-width="1.6" stroke-linecap="round" />
  <path d="M32 50 V74 M40 50 V74 M48 50 V74" stroke="#a89470" stroke-width="2" />
{:else}
  <!-- parapluie -->
  <path d="M8 40 Q40 2 72 40 Q64 34 56 40 Q48 34 40 40 Q32 34 24 40 Q16 34 8 40 Z" fill="#1d3a8a" />
  <path
    d="M20 22 Q32 10 44 8"
    stroke="#fff"
    stroke-width="2.5"
    opacity="0.3"
    fill="none"
    stroke-linecap="round"
  />
  <path
    d="M40 40 V68 Q40 76 32 74"
    stroke="#4a3412"
    stroke-width="3.5"
    fill="none"
    stroke-linecap="round"
  />
{/if}
