<script lang="ts">
  // Anglais (2.5D) : Big Ben, bus à impériale, cabine rouge, tasse de thé, parapluie.
  let { kind }: { kind: number } = $props();
  const id = $props.id();
</script>

<defs>
  <linearGradient id="{id}-red" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#ff6b7d" />
    <stop offset="1" stop-color="#b30d2a" />
  </linearGradient>
  <linearGradient id="{id}-stone" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#f3e4bd" />
    <stop offset="1" stop-color="#c3a66b" />
  </linearGradient>
  <linearGradient id="{id}-navy" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#4f6fc4" />
    <stop offset="1" stop-color="#1d3a8a" />
  </linearGradient>
  <linearGradient id="{id}-glass" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#eef7ff" />
    <stop offset="1" stop-color="#9cc3ea" />
  </linearGradient>
  <radialGradient id="{id}-china" cx="35%" cy="30%" r="80%">
    <stop offset="0" stop-color="#ffffff" />
    <stop offset="1" stop-color="#cdd6ea" />
  </radialGradient>
</defs>

<ellipse cx="50" cy="92" rx="30" ry="6" fill="rgb(20 30 70 / 18%)" />
{#if kind === 0}
  <!-- Big Ben -->
  <path d="M60 30 L66 27 V88 L60 91 Z" fill="#9c8350" />
  <rect x="36" y="30" width="24" height="61" fill="url(#{id}-stone)" />
  <path d="M40 60 V86 M48 60 V86 M56 60 V86" stroke="#b39558" stroke-width="2" />
  <rect x="34" y="27" width="28" height="5" fill="#d9c28a" />
  <circle cx="48" cy="43" r="9" fill="#fff" stroke="#c9a54a" stroke-width="2.5" />
  <path d="M48 43 V37 M48 43 L52 45" stroke="#1d3a8a" stroke-width="1.8" stroke-linecap="round" />
  <path d="M34 27 L48 6 L62 27 Z" fill="url(#{id}-navy)" />
  <path d="M62 27 L66 24 L48 6 Z" fill="#162c6a" />
  <path d="M48 6 V0" stroke="#e0b83a" stroke-width="2.5" stroke-linecap="round" />
  <path d="M38 34 V56" stroke="#fff" stroke-width="2" opacity="0.5" stroke-linecap="round" />
{:else if kind === 1}
  <!-- bus à impériale -->
  <path d="M86 32 L92 36 V84 L86 86 Z" fill="#7a0a1d" />
  <rect x="10" y="28" width="76" height="58" rx="9" fill="url(#{id}-red)" />
  <rect x="16" y="35" width="64" height="15" rx="3" fill="url(#{id}-glass)" />
  <rect x="16" y="57" width="46" height="13" rx="3" fill="url(#{id}-glass)" />
  <path
    d="M34 35 V50 M50 35 V50 M66 35 V50 M34 57 V70 M50 57 V70"
    stroke="#b30d2a"
    stroke-width="2.5"
  />
  <rect x="66" y="57" width="12" height="25" rx="2" fill="#7a0a1d" />
  <rect x="10" y="52" width="76" height="3" fill="#ffd23f" />
  <path
    d="M14 31 Q40 27 70 29"
    stroke="#fff"
    stroke-width="2.5"
    stroke-linecap="round"
    opacity="0.5"
    fill="none"
  />
  <circle cx="26" cy="86" r="7.5" fill="#222" />
  <circle cx="26" cy="86" r="3" fill="#bbb" />
  <circle cx="70" cy="86" r="7.5" fill="#222" />
  <circle cx="70" cy="86" r="3" fill="#bbb" />
{:else if kind === 2}
  <!-- cabine téléphonique -->
  <path d="M66 24 L74 20 V86 L66 91 Z" fill="#7a0a1d" />
  <rect x="30" y="24" width="36" height="67" rx="3" fill="url(#{id}-red)" />
  <path d="M28 24 Q48 12 68 24 Z" fill="#c8102e" />
  <rect x="34" y="28" width="28" height="5" rx="1" fill="#1d1d1d" />
  <rect x="35" y="37" width="26" height="40" rx="2" fill="url(#{id}-glass)" />
  <path d="M35 46 H61 M35 55 H61 M35 64 H61 M48 37 V77" stroke="#c8102e" stroke-width="2.2" />
  <rect x="34" y="80" width="28" height="7" rx="1" fill="#9c0c24" />
  <path d="M32 30 V86" stroke="#fff" stroke-width="2" opacity="0.4" stroke-linecap="round" />
{:else if kind === 3}
  <!-- tasse de thé -->
  <path
    d="M42 26 Q36 18 42 10 M54 26 Q48 18 54 10"
    stroke="#9fb2d6"
    stroke-width="3"
    fill="none"
    stroke-linecap="round"
    opacity="0.8"
  />
  <ellipse cx="50" cy="86" rx="34" ry="7" fill="#b9c4dc" />
  <ellipse cx="50" cy="84" rx="34" ry="7" fill="url(#{id}-china)" />
  <path d="M72 46 Q88 46 86 58 Q84 68 70 66" stroke="#cdd6ea" stroke-width="6" fill="none" />
  <path d="M24 38 H76 Q76 80 50 82 Q24 80 24 38 Z" fill="url(#{id}-china)" />
  <path d="M26 52 H74" stroke="#1d3a8a" stroke-width="3" />
  <ellipse cx="50" cy="38" rx="26" ry="6" fill="#fff" />
  <ellipse cx="50" cy="39" rx="22" ry="4.5" fill="#a5612a" />
  <path
    d="M29 44 Q30 64 40 74"
    stroke="#fff"
    stroke-width="3"
    stroke-linecap="round"
    fill="none"
    opacity="0.8"
  />
{:else}
  <!-- parapluie -->
  <path
    d="M50 30 V80 Q50 90 42 88"
    stroke="#5a3b1c"
    stroke-width="4"
    fill="none"
    stroke-linecap="round"
  />
  <path
    d="M12 46 Q14 14 50 12 Q86 14 88 46 Q80 40 71 46 Q61 39 50 46 Q39 39 29 46 Q20 40 12 46 Z"
    fill="url(#{id}-navy)"
  />
  <path d="M50 12 Q40 26 29 46 M50 12 Q60 26 71 46" stroke="#162c6a" stroke-width="2" fill="none" />
  <path d="M50 12 Q50 30 50 46" stroke="#c8102e" stroke-width="3" fill="none" />
  <path
    d="M20 36 Q28 20 44 16"
    stroke="#fff"
    stroke-width="2.5"
    fill="none"
    opacity="0.5"
    stroke-linecap="round"
  />
  <circle cx="50" cy="10" r="3" fill="#e0b83a" />
{/if}
