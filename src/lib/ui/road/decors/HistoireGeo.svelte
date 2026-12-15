<script lang="ts">
  // Histoire-géo (2.5D) : globe, tour de château, pyramide, boussole, carte au trésor.
  let { kind }: { kind: number } = $props();
  const id = $props.id();
</script>

<defs>
  <radialGradient id="{id}-sea" cx="35%" cy="30%" r="75%">
    <stop offset="0" stop-color="#9fd8ff" />
    <stop offset="1" stop-color="#2464a8" />
  </radialGradient>
  <linearGradient id="{id}-stone" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#e7dcc4" />
    <stop offset="1" stop-color="#a8977a" />
  </linearGradient>
  <linearGradient id="{id}-brass" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#f7e08a" />
    <stop offset="1" stop-color="#a8761a" />
  </linearGradient>
  <linearGradient id="{id}-paper" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fbf0d4" />
    <stop offset="1" stop-color="#e2c993" />
  </linearGradient>
</defs>

<ellipse cx="50" cy="92" rx="30" ry="6" fill="rgb(60 40 10 / 18%)" />
{#if kind === 0}
  <!-- globe -->
  <path d="M38 90 H62 L58 82 H42 Z" fill="#7a4a22" />
  <path d="M50 82 V72" stroke="#7a4a22" stroke-width="4" />
  <circle cx="50" cy="42" r="28" fill="url(#{id}-sea)" />
  <path d="M34 28 Q42 22 48 30 Q44 38 50 44 Q42 50 36 44 Q30 36 34 28 Z" fill="#6fbf5a" />
  <path d="M56 46 Q66 42 70 52 Q64 62 56 58 Z M54 22 Q62 18 68 26 Q60 30 54 22 Z" fill="#6fbf5a" />
  <path d="M26 30 A30 30 0 0 1 78 60" stroke="url(#{id}-brass)" stroke-width="3.5" fill="none" />
  <path
    d="M36 26 Q42 20 52 19"
    stroke="#fff"
    stroke-width="3"
    stroke-linecap="round"
    fill="none"
    opacity="0.6"
  />
{:else if kind === 1}
  <!-- tour de château -->
  <path d="M50 18 V4 L64 9 L50 14" fill="#9a4a1c" stroke="#5a3a1a" stroke-width="2" />
  <path d="M68 30 L74 27 V88 L68 91 Z" fill="#857558" />
  <rect x="32" y="30" width="36" height="61" fill="url(#{id}-stone)" />
  <path d="M28 20 H72 V32 H28 Z" fill="url(#{id}-stone)" />
  <path
    d="M28 20 V14 H36 V20 M42 20 V14 H50 V20 M56 20 V14 H64 V20 M70 20 V14 H72"
    fill="url(#{id}-stone)"
    stroke="#a8977a"
    stroke-width="1"
  />
  <path
    d="M32 46 H68 M32 62 H68 M32 78 H68 M44 30 V46 M56 46 V62 M44 62 V78"
    stroke="#bba98a"
    stroke-width="1.5"
  />
  <path d="M44 91 V78 Q50 70 56 78 V91 Z" fill="#5a3a1a" />
  <path d="M46 52 V44 Q50 40 54 44 V52 Z" fill="#3a2a14" />
  <path d="M35 34 V86" stroke="#fff" stroke-width="2" opacity="0.4" stroke-linecap="round" />
{:else if kind === 2}
  <!-- pyramide -->
  <path d="M50 14 L12 88 H56 Z" fill="#f2d59a" />
  <path d="M50 14 L56 88 L90 80 Z" fill="#c9a061" />
  <path
    d="M22 70 H46 M31 52 H48 M40 34 H50 M56 74 L80 70 M54 54 L70 52"
    stroke="#b8925a"
    stroke-width="1.5"
  />
  <path d="M46 26 L28 64" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity="0.5" />
{:else if kind === 3}
  <!-- boussole -->
  <ellipse cx="52" cy="62" rx="34" ry="30" fill="#7a5410" />
  <circle cx="50" cy="56" r="32" fill="url(#{id}-brass)" />
  <circle cx="50" cy="56" r="25" fill="#fbf6e6" />
  <path d="M50 34 V40 M50 72 V78 M28 56 H34 M66 56 H72" stroke="#7a5410" stroke-width="2.5" />
  <path d="M50 38 L56 56 L50 54 L44 56 Z" fill="#d23c3c" />
  <path d="M50 74 L56 56 L50 58 L44 56 Z" fill="#8a8a8a" />
  <circle cx="50" cy="56" r="3" fill="#7a5410" />
  <path
    d="M30 40 Q38 30 50 28"
    stroke="#fff"
    stroke-width="3"
    stroke-linecap="round"
    fill="none"
    opacity="0.6"
  />
{:else}
  <!-- carte au trésor -->
  <path d="M18 30 H78 V80 H18 Z" fill="url(#{id}-paper)" />
  <path
    d="M18 30 Q8 30 10 40 Q12 46 18 44 M78 80 Q88 80 86 70 Q84 64 78 66"
    fill="#d7bd84"
    stroke="#b8975a"
    stroke-width="1.5"
  />
  <path
    d="M26 70 Q34 56 44 62 T60 48"
    stroke="#9a4a1c"
    stroke-width="2.5"
    fill="none"
    stroke-dasharray="4 4"
  />
  <path
    d="M62 40 L70 48 M70 40 L62 48"
    stroke="#d23c3c"
    stroke-width="3.5"
    stroke-linecap="round"
  />
  <path d="M28 40 Q32 36 36 40 Q40 44 44 40" stroke="#5c7a3a" stroke-width="2.5" fill="none" />
  <path d="M22 34 H50" stroke="#fff" stroke-width="2" opacity="0.6" stroke-linecap="round" />
{/if}
