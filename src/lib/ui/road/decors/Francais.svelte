<script lang="ts">
  let { kind }: { kind: number } = $props();
  const id = $props.id();
</script>

<defs>
  <linearGradient id="{id}-feather" x1="0" y1="1" x2="1" y2="0">
    <stop offset="0" stop-color="#e9dccb" />
    <stop offset="1" stop-color="#ffffff" />
  </linearGradient>
  <radialGradient id="{id}-ink" cx="35%" cy="30%" r="80%">
    <stop offset="0" stop-color="#5a6fc0" />
    <stop offset="1" stop-color="#1c2a5e" />
  </radialGradient>
</defs>
{#if kind === 0}
  <path
    d="M20 72 C10 44 30 14 66 6 C54 30 42 54 20 72 Z"
    fill="url(#{id}-feather)"
    stroke="#c4b29c"
    stroke-width="1.5"
  />
  <path d="M20 72 C34 50 48 28 66 6" stroke="#8c2f5c" stroke-width="2" fill="none" />
{:else if kind === 1}
  <path d="M22 40 H58 L62 72 H18 Z" fill="url(#{id}-ink)" />
  <rect x="30" y="30" width="20" height="12" rx="3" fill="#2b3f9e" />
  <ellipse cx="34" cy="52" rx="4" ry="8" fill="#fff" opacity="0.35" />
{:else if kind === 2}
  <path
    d="M8 22 Q24 16 40 22 V70 Q24 64 8 70 Z"
    fill="#fffaf2"
    stroke="#8c2f5c"
    stroke-width="2.5"
  />
  <path
    d="M72 22 Q56 16 40 22 V70 Q56 64 72 70 Z"
    fill="#fffaf2"
    stroke="#8c2f5c"
    stroke-width="2.5"
  />
  <path
    d="M14 32 H34 M14 40 H34 M14 48 H30 M46 32 H66 M46 40 H66 M46 48 H62"
    stroke="#b9a89a"
    stroke-width="2"
  />
{:else}
  <text x="10" y="40" class="letter">é</text>
  <text x="40" y="70" class="letter blue">ç</text>
  <text x="46" y="30" class="letter small">à</text>
{/if}

<style>
  .letter {
    font:
      900 34px Georgia,
      serif;
    fill: #8c2f5c;
  }
  .blue {
    fill: #2b3f9e;
  }
  .small {
    font-size: 24px;
  }
</style>
