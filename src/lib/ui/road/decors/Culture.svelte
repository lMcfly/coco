<script lang="ts">
  let { kind }: { kind: number } = $props();
  const id = $props.id();
</script>

<defs>
  <radialGradient id="{id}-glass" cx="38%" cy="32%" r="75%">
    <stop offset="0" stop-color="#ffffff" />
    <stop offset="1" stop-color="#f2c21b" />
  </radialGradient>
  <radialGradient id="{id}-globe" cx="35%" cy="30%" r="80%">
    <stop offset="0" stop-color="#bfe8ff" />
    <stop offset="1" stop-color="#3a7fd0" />
  </radialGradient>
</defs>
{#if kind === 0}
  <path
    d="M40 6 a22 22 0 0 1 13 40 v8 h-26 v-8 a22 22 0 0 1 13 -40 Z"
    fill="url(#{id}-glass)"
    stroke="#d9a400"
    stroke-width="2"
  />
  <rect x="28" y="56" width="24" height="12" rx="3" fill="#a8a8b0" />
  <ellipse cx="32" cy="18" rx="4" ry="8" fill="#fff" opacity="0.8" transform="rotate(25 32 18)" />
{:else if kind === 1}
  <rect x="10" y="54" width="60" height="14" rx="3" fill="#6a3fc8" />
  <rect x="14" y="40" width="54" height="14" rx="3" fill="#e0a800" />
  <rect x="8" y="26" width="58" height="14" rx="3" fill="#0b7a4b" />
  <path d="M12 58 H66 M18 44 H64 M12 30 H62" stroke="#fff" stroke-width="1.5" opacity="0.4" />
{:else if kind === 2}
  <circle cx="40" cy="34" r="26" fill="url(#{id}-globe)" />
  <path
    d="M22 26 Q34 20 38 30 Q44 40 56 34 M26 46 Q34 42 40 50"
    fill="none"
    stroke="#3c9a4c"
    stroke-width="5"
    stroke-linecap="round"
  />
  <path d="M10 34 A30 30 0 0 0 70 34" fill="none" stroke="#a87a2a" stroke-width="3" />
  <path d="M40 64 V74 M28 76 H52" stroke="#a87a2a" stroke-width="4" stroke-linecap="round" />
{:else}
  <circle cx="34" cy="32" r="20" fill="#e6f4ff" stroke="#5a4d75" stroke-width="6" />
  <path d="M24 24 Q30 18 38 18" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" />
  <path d="M49 47 L68 68" stroke="#5a4d75" stroke-width="9" stroke-linecap="round" />
{/if}
