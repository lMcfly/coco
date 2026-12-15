<script lang="ts">
  // Pop culture (2.5D) : télé rétro, pop-corn, manette, clap, vinyle.
  let { kind }: { kind: number } = $props();
  const id = $props.id();
</script>

<defs>
  <linearGradient id="{id}-pink" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#ff9cc8" />
    <stop offset="1" stop-color="#d23c7c" />
  </linearGradient>
  <linearGradient id="{id}-screen" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#8ff5ea" />
    <stop offset="1" stop-color="#169c92" />
  </linearGradient>
  <linearGradient id="{id}-purple" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#9d8af0" />
    <stop offset="1" stop-color="#4b3a9e" />
  </linearGradient>
  <radialGradient id="{id}-disc" cx="40%" cy="35%" r="70%">
    <stop offset="0" stop-color="#4a4460" />
    <stop offset="1" stop-color="#14101f" />
  </radialGradient>
  <radialGradient id="{id}-puff" cx="35%" cy="30%" r="70%">
    <stop offset="0" stop-color="#fffaf0" />
    <stop offset="1" stop-color="#f2cf7a" />
  </radialGradient>
</defs>

<ellipse cx="50" cy="92" rx="32" ry="6" fill="rgb(0 0 0 / 30%)" />
{#if kind === 0}
  <!-- télé rétro -->
  <path
    d="M30 30 L22 14 M58 30 L70 12"
    stroke="#c9c2e8"
    stroke-width="2.5"
    stroke-linecap="round"
  />
  <circle cx="22" cy="14" r="3" fill="#ff5c9f" />
  <circle cx="70" cy="12" r="3" fill="#3de0d0" />
  <path d="M80 34 L88 30 V78 L80 84 Z" fill="#8e1f50" />
  <rect x="14" y="32" width="66" height="52" rx="10" fill="url(#{id}-pink)" />
  <rect x="21" y="39" width="42" height="36" rx="8" fill="#1b1530" />
  <rect x="24" y="42" width="36" height="30" rx="6" fill="url(#{id}-screen)" />
  <path
    d="M28 47 Q36 44 46 45"
    stroke="#fff"
    stroke-width="3"
    stroke-linecap="round"
    fill="none"
    opacity="0.6"
  />
  <circle cx="71" cy="48" r="4" fill="#ffd23f" />
  <circle cx="71" cy="61" r="4" fill="#3de0d0" />
  <path
    d="M18 36 Q30 33 46 34"
    stroke="#fff"
    stroke-width="2"
    stroke-linecap="round"
    fill="none"
    opacity="0.5"
  />
  <path d="M24 84 L20 91 M70 84 L74 91" stroke="#8e1f50" stroke-width="4" stroke-linecap="round" />
{:else if kind === 1}
  <!-- pot de pop-corn -->
  <circle cx="34" cy="34" r="11" fill="url(#{id}-puff)" />
  <circle cx="50" cy="28" r="13" fill="url(#{id}-puff)" />
  <circle cx="66" cy="34" r="11" fill="url(#{id}-puff)" />
  <circle cx="42" cy="40" r="10" fill="url(#{id}-puff)" />
  <circle cx="58" cy="41" r="10" fill="url(#{id}-puff)" />
  <path d="M24 42 H76 L68 90 H32 Z" fill="#fff" />
  <path d="M33 42 H43 L42 90 H36 Z M57 42 H67 L64 90 H58 Z" fill="#ff5c9f" />
  <path d="M68 42 H76 L68 90 H64 Z" fill="rgb(0 0 0 / 18%)" />
  <ellipse cx="50" cy="42" rx="26" ry="5" fill="#ffd8e8" />
  <path d="M28 48 L31 80" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.7" />
{:else if kind === 2}
  <!-- manette -->
  <path
    d="M20 46 H80 Q92 46 90 64 L86 80 Q83 90 73 84 L62 74 H38 L27 84 Q17 90 14 80 L10 64 Q8 46 20 46 Z"
    fill="#2f2470"
    transform="translate(0 6)"
  />
  <path
    d="M20 46 H80 Q92 46 90 64 L86 80 Q83 90 73 84 L62 74 H38 L27 84 Q17 90 14 80 L10 64 Q8 46 20 46 Z"
    fill="url(#{id}-purple)"
  />
  <path
    d="M22 50 Q40 47 60 48"
    stroke="#fff"
    stroke-width="2.5"
    stroke-linecap="round"
    opacity="0.45"
    fill="none"
  />
  <path d="M30 56 V70 M23 63 H37" stroke="#1b1530" stroke-width="6" stroke-linecap="round" />
  <circle cx="64" cy="58" r="4.5" fill="#ff5c9f" />
  <circle cx="73" cy="65" r="4.5" fill="#ffd23f" />
  <circle cx="63" cy="57" r="1.5" fill="#fff" />
  <circle cx="72" cy="64" r="1.5" fill="#fff" />
{:else if kind === 3}
  <!-- clap de cinéma -->
  <path d="M78 44 L86 40 V82 L78 88 Z" fill="#14101f" />
  <rect x="16" y="44" width="62" height="44" rx="4" fill="#2a2340" />
  <path d="M16 56 H78" stroke="#4a4166" stroke-width="2" />
  <path
    d="M24 66 H60 M24 76 H48"
    stroke="#c9c2e8"
    stroke-width="3"
    stroke-linecap="round"
    opacity="0.7"
  />
  <g transform="rotate(-16 16 42)">
    <rect x="16" y="32" width="62" height="11" rx="2" fill="#f6f2ff" />
    <path
      d="M24 32 L32 43 M40 32 L48 43 M56 32 L64 43 M72 32 L77 39"
      stroke="#1b1530"
      stroke-width="6"
    />
  </g>
  <rect x="16" y="43" width="62" height="5" fill="#f6f2ff" />
{:else}
  <!-- vinyle -->
  <ellipse cx="54" cy="55" rx="34" ry="34" fill="#0b0814" />
  <circle cx="50" cy="52" r="34" fill="url(#{id}-disc)" />
  <circle cx="50" cy="52" r="27" fill="none" stroke="rgb(255 255 255 / 8%)" stroke-width="1.5" />
  <circle cx="50" cy="52" r="21" fill="none" stroke="rgb(255 255 255 / 8%)" stroke-width="1.5" />
  <circle cx="50" cy="52" r="12" fill="#ff5c9f" />
  <circle cx="50" cy="52" r="2.5" fill="#14101f" />
  <path
    d="M28 36 A28 28 0 0 1 44 25"
    stroke="#fff"
    stroke-width="3"
    stroke-linecap="round"
    fill="none"
    opacity="0.35"
  />
{/if}
